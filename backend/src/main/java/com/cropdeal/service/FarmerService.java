package com.cropdeal.service;

import com.cropdeal.dto.CropRequest;
import com.cropdeal.dto.CropResponse;
import com.cropdeal.dto.CropUpdateRequest;
import com.cropdeal.dto.InvoiceResponse;
import com.cropdeal.dto.RatingResponse;
import com.cropdeal.entity.Crop;
import com.cropdeal.exception.NotFoundException;
import com.cropdeal.repository.CropRepository;
import com.cropdeal.repository.InvoiceRepository;
import com.cropdeal.repository.RatingRepository;
import com.cropdeal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FarmerService {

    private final CropRepository cropRepository;
    private final RatingRepository ratingRepository;
    private final InvoiceRepository invoiceRepository;
    private final UserRepository userRepository;

    @Transactional
    public CropResponse addCrop(UUID farmerId, CropRequest request) {
        // Same crop listed again by the same farmer → merge quantities instead of duplicating
        Crop crop = cropRepository
                .findByCropNameAndCropTypeAndLocationAndPriceAndFarmerId(
                        request.cropName(), request.cropType(), request.location(), request.price(), farmerId)
                .map(existing -> {
                    existing.setQuantityInKg(existing.getQuantityInKg().add(request.quantityInKg()));
                    existing.setSold(false);
                    return existing;
                })
                .orElseGet(() -> {
                    Crop c = new Crop();
                    c.setCropName(request.cropName());
                    c.setCropType(request.cropType());
                    c.setQuantityInKg(request.quantityInKg());
                    c.setLocation(request.location());
                    c.setPrice(request.price());
                    c.setFarmerId(farmerId);
                    return c;
                });
        return toResponse(cropRepository.saveAndFlush(crop));
    }

    public List<CropResponse> getMyCrops(UUID farmerId) {
        return cropRepository.findByFarmerId(farmerId).stream().map(FarmerService::toResponse).toList();
    }

    public CropResponse getMyCrop(UUID farmerId, UUID cropId) {
        return toResponse(ownedCrop(farmerId, cropId));
    }

    @Transactional
    public CropResponse editCrop(UUID farmerId, UUID cropId, CropUpdateRequest request) {
        Crop crop = ownedCrop(farmerId, cropId);
        if (request.cropName() != null && !request.cropName().isBlank()) crop.setCropName(request.cropName());
        if (request.cropType() != null && !request.cropType().isBlank()) crop.setCropType(request.cropType());
        if (request.location() != null && !request.location().isBlank()) crop.setLocation(request.location());
        if (request.quantityInKg() != null && request.quantityInKg().signum() > 0) {
            crop.setQuantityInKg(request.quantityInKg());
            crop.setSold(false);
        }
        if (request.price() != null && request.price().signum() > 0) crop.setPrice(request.price());
        return toResponse(cropRepository.saveAndFlush(crop));
    }

    @Transactional
    public void deleteCrop(UUID farmerId, UUID cropId) {
        cropRepository.delete(ownedCrop(farmerId, cropId));
    }

    public List<RatingResponse> getMyReviews(UUID farmerId) {
        var ratings = ratingRepository.findByFarmerId(farmerId);
        Map<UUID, String> dealerNames = usernamesFor(ratings.stream().map(r -> r.getDealerId()).toList());
        return ratings.stream()
                .map(r -> new RatingResponse(r.getRatingId(), r.getRatingStar(), r.getReview(), r.getCreatedOn(),
                        r.getDealerId(), dealerNames.getOrDefault(r.getDealerId(), "Unknown"),
                        r.getFarmerId(), null))
                .toList();
    }

    public List<InvoiceResponse> getMyInvoices(UUID farmerId) {
        var invoices = invoiceRepository.findByFarmerId(farmerId);
        Map<UUID, String> cropNames = cropNamesFor(invoices.stream().map(i -> i.getCropId()).toList());
        return invoices.stream()
                .map(i -> new InvoiceResponse(i.getInvoiceId(), i.getCropId(),
                        cropNames.getOrDefault(i.getCropId(), "Unknown"),
                        i.getDealerId(), i.getFarmerId(), i.getQuantity(), i.getUnitPrice(), i.getTotalAmount(),
                        i.getInvoiceDate(), i.getPaymentMethod(), i.getPaymentStatus(), i.getTransactionId()))
                .toList();
    }

    private Crop ownedCrop(UUID farmerId, UUID cropId) {
        return cropRepository.findByCropIdAndFarmerId(cropId, farmerId)
                .orElseThrow(() -> new NotFoundException("Crop not found"));
    }

    private Map<UUID, String> usernamesFor(List<UUID> userIds) {
        return userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(u -> u.getId(), u -> u.getUsername()));
    }

    private Map<UUID, String> cropNamesFor(List<UUID> cropIds) {
        return cropRepository.findAllById(cropIds).stream()
                .collect(Collectors.toMap(Crop::getCropId, Crop::getCropName, (a, b) -> a));
    }

    public static CropResponse toResponse(Crop c) {
        return new CropResponse(c.getCropId(), c.getCropName(), c.getCropType(), c.getQuantityInKg(),
                c.getLocation(), c.getPrice(), c.isSold(), c.getCreatedOn(), c.getFarmerId());
    }
}
