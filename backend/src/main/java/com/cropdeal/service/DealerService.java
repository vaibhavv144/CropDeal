package com.cropdeal.service;

import com.cropdeal.dto.CartItemRequest;
import com.cropdeal.dto.CartItemResponse;
import com.cropdeal.dto.InvoiceResponse;
import com.cropdeal.dto.RatingRequest;
import com.cropdeal.dto.RatingResponse;
import com.cropdeal.dto.RatingUpdateRequest;
import com.cropdeal.dto.SubscriptionResponse;
import com.cropdeal.entity.CartItem;
import com.cropdeal.entity.Crop;
import com.cropdeal.entity.Invoice;
import com.cropdeal.entity.Rating;
import com.cropdeal.entity.Subscription;
import com.cropdeal.exception.BadRequestException;
import com.cropdeal.exception.NotFoundException;
import com.cropdeal.repository.CartItemRepository;
import com.cropdeal.repository.CropRepository;
import com.cropdeal.repository.InvoiceRepository;
import com.cropdeal.repository.RatingRepository;
import com.cropdeal.repository.SubscriptionRepository;
import com.cropdeal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DealerService {

    private final CropRepository cropRepository;
    private final CartItemRepository cartItemRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final InvoiceRepository invoiceRepository;
    private final RatingRepository ratingRepository;
    private final UserRepository userRepository;

    // ---------- Marketplace ----------

    public List<com.cropdeal.dto.CropResponse> getAllCrops() {
        return cropRepository.findAll().stream().map(FarmerService::toResponse).toList();
    }

    // ---------- Subscriptions ----------

    @Transactional
    public SubscriptionResponse subscribe(UUID dealerId, UUID cropId) {
        Crop crop = cropRepository.findById(cropId)
                .orElseThrow(() -> new NotFoundException("Crop not found"));
        if (subscriptionRepository.existsByDealerIdAndCropId(dealerId, cropId)) {
            throw new BadRequestException("You are already subscribed to this crop");
        }
        Subscription sub = new Subscription();
        sub.setDealerId(dealerId);
        sub.setCropId(cropId);
        sub = subscriptionRepository.saveAndFlush(sub);
        String farmerName = userRepository.findById(crop.getFarmerId())
                .map(u -> u.getUsername()).orElse("Unknown");
        return new SubscriptionResponse(sub.getSubscriptionId(), cropId, crop.getCropName(), farmerName, sub.getCreatedOn());
    }

    public List<SubscriptionResponse> getSubscriptions(UUID dealerId) {
        var subs = subscriptionRepository.findByDealerId(dealerId);
        Map<UUID, Crop> crops = cropsById(subs.stream().map(Subscription::getCropId).toList());
        Map<UUID, String> farmerNames = usernamesFor(
                crops.values().stream().map(Crop::getFarmerId).distinct().toList());
        return subs.stream()
                .map(s -> {
                    Crop crop = crops.get(s.getCropId());
                    return new SubscriptionResponse(s.getSubscriptionId(), s.getCropId(),
                            crop != null ? crop.getCropName() : "Unknown",
                            crop != null ? farmerNames.getOrDefault(crop.getFarmerId(), "Unknown") : "Unknown",
                            s.getCreatedOn());
                })
                .toList();
    }

    // ---------- Cart (per-dealer, DB-backed) ----------

    public List<CartItemResponse> getCart(UUID dealerId) {
        return toCartResponses(cartItemRepository.findByDealerId(dealerId));
    }

    @Transactional
    public List<CartItemResponse> addToCart(UUID dealerId, CartItemRequest request) {
        Crop crop = cropRepository.findById(request.cropId())
                .orElseThrow(() -> new NotFoundException("Crop not found"));
        if (crop.isSold()) {
            throw new BadRequestException("This crop is sold out");
        }

        CartItem item = cartItemRepository.findByDealerIdAndCropId(dealerId, request.cropId())
                .orElse(null);
        BigDecimal newQuantity = item == null
                ? request.quantityInKg()
                : item.getQuantityInKg().add(request.quantityInKg());
        if (newQuantity.compareTo(crop.getQuantityInKg()) > 0) {
            throw new BadRequestException("Requested quantity exceeds available stock ("
                    + crop.getQuantityInKg() + " kg)");
        }

        if (item == null) {
            item = new CartItem();
            item.setDealerId(dealerId);
            item.setCropId(request.cropId());
        }
        item.setQuantityInKg(newQuantity);
        cartItemRepository.save(item);
        return getCart(dealerId);
    }

    @Transactional
    public List<CartItemResponse> editCart(UUID dealerId, UUID cropId, BigDecimal quantityInKg) {
        CartItem item = cartItemRepository.findByDealerIdAndCropId(dealerId, cropId)
                .orElseThrow(() -> new NotFoundException("Cart item not found"));
        Crop crop = cropRepository.findById(cropId)
                .orElseThrow(() -> new NotFoundException("Crop not found"));
        if (quantityInKg.compareTo(crop.getQuantityInKg()) > 0) {
            throw new BadRequestException("Requested quantity exceeds available stock ("
                    + crop.getQuantityInKg() + " kg)");
        }
        item.setQuantityInKg(quantityInKg);
        cartItemRepository.save(item);
        return getCart(dealerId);
    }

    @Transactional
    public void clearCart(UUID dealerId) {
        cartItemRepository.deleteByDealerId(dealerId);
    }

    public BigDecimal getCartTotal(UUID dealerId) {
        return cartItemRepository.findByDealerId(dealerId).stream()
                .map(item -> cropRepository.findById(item.getCropId())
                        .map(crop -> crop.getPrice().multiply(item.getQuantityInKg()))
                        .orElse(BigDecimal.ZERO))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // ---------- Purchase ----------

    @Transactional
    public List<InvoiceResponse> purchase(UUID dealerId, String paymentMethod) {
        List<CartItem> cart = cartItemRepository.findByDealerId(dealerId);
        if (cart.isEmpty()) {
            throw new BadRequestException("Your cart is empty");
        }

        String transactionId = UUID.randomUUID().toString();
        Instant now = Instant.now();
        List<Invoice> invoices = new ArrayList<>();

        for (CartItem item : cart) {
            Crop crop = cropRepository.findById(item.getCropId())
                    .orElseThrow(() -> new NotFoundException("Crop no longer exists"));
            if (crop.isSold() || item.getQuantityInKg().compareTo(crop.getQuantityInKg()) > 0) {
                throw new BadRequestException("Insufficient stock for " + crop.getCropName());
            }

            crop.setQuantityInKg(crop.getQuantityInKg().subtract(item.getQuantityInKg()));
            if (crop.getQuantityInKg().signum() == 0) {
                crop.setSold(true);
            }
            cropRepository.save(crop);

            Invoice invoice = new Invoice();
            invoice.setCropId(crop.getCropId());
            invoice.setDealerId(dealerId);
            invoice.setFarmerId(crop.getFarmerId());
            invoice.setQuantity(item.getQuantityInKg());
            invoice.setUnitPrice(crop.getPrice());
            invoice.setTotalAmount(crop.getPrice().multiply(item.getQuantityInKg()));
            invoice.setInvoiceDate(now);
            invoice.setPaymentMethod(paymentMethod);
            invoice.setPaymentStatus("Success");
            invoice.setTransactionId(transactionId);
            invoices.add(invoiceRepository.save(invoice));
        }

        cartItemRepository.deleteByDealerId(dealerId);
        return toInvoiceResponses(invoices);
    }

    // ---------- Invoices ----------

    public List<InvoiceResponse> getInvoices(UUID dealerId) {
        return toInvoiceResponses(invoiceRepository.findByDealerId(dealerId));
    }

    // ---------- Ratings ----------

    @Transactional
    public RatingResponse addRating(UUID dealerId, RatingRequest request) {
        userRepository.findById(request.farmerId())
                .orElseThrow(() -> new NotFoundException("Farmer not found"));
        Rating rating = new Rating();
        rating.setDealerId(dealerId);
        rating.setFarmerId(request.farmerId());
        rating.setRatingStar(request.ratingStar());
        rating.setReview(request.review());
        return toRatingResponse(ratingRepository.saveAndFlush(rating));
    }

    public List<RatingResponse> getRatings(UUID dealerId) {
        var ratings = ratingRepository.findByDealerId(dealerId);
        Map<UUID, String> farmerNames = usernamesFor(ratings.stream().map(Rating::getFarmerId).toList());
        return ratings.stream()
                .map(r -> new RatingResponse(r.getRatingId(), r.getRatingStar(), r.getReview(), r.getCreatedOn(),
                        r.getDealerId(), null, r.getFarmerId(),
                        farmerNames.getOrDefault(r.getFarmerId(), "Unknown")))
                .toList();
    }

    public RatingResponse getRating(UUID dealerId, UUID ratingId) {
        return toRatingResponse(ownedRating(dealerId, ratingId));
    }

    @Transactional
    public RatingResponse editRating(UUID dealerId, UUID ratingId, RatingUpdateRequest request) {
        Rating rating = ownedRating(dealerId, ratingId);
        rating.setRatingStar(request.ratingStar());
        rating.setReview(request.review());
        return toRatingResponse(ratingRepository.saveAndFlush(rating));
    }

    @Transactional
    public RatingResponse deleteRating(UUID dealerId, UUID ratingId) {
        Rating rating = ownedRating(dealerId, ratingId);
        RatingResponse response = toRatingResponse(rating);
        ratingRepository.delete(rating);
        return response;
    }

    // ---------- helpers ----------

    private Rating ownedRating(UUID dealerId, UUID ratingId) {
        return ratingRepository.findByRatingIdAndDealerId(ratingId, dealerId)
                .orElseThrow(() -> new NotFoundException("Rating not found"));
    }

    private RatingResponse toRatingResponse(Rating r) {
        String farmerName = userRepository.findById(r.getFarmerId())
                .map(u -> u.getUsername()).orElse("Unknown");
        return new RatingResponse(r.getRatingId(), r.getRatingStar(), r.getReview(), r.getCreatedOn(),
                r.getDealerId(), null, r.getFarmerId(), farmerName);
    }

    private List<CartItemResponse> toCartResponses(List<CartItem> items) {
        Map<UUID, Crop> crops = cropsById(items.stream().map(CartItem::getCropId).toList());
        return items.stream()
                .map(item -> {
                    Crop crop = crops.get(item.getCropId());
                    BigDecimal unitPrice = crop != null ? crop.getPrice() : BigDecimal.ZERO;
                    return new CartItemResponse(item.getCropId(),
                            crop != null ? crop.getCropName() : "Unknown",
                            item.getQuantityInKg(), unitPrice,
                            unitPrice.multiply(item.getQuantityInKg()),
                            crop != null ? crop.getFarmerId() : null);
                })
                .toList();
    }

    List<InvoiceResponse> toInvoiceResponses(List<Invoice> invoices) {
        Map<UUID, Crop> crops = cropsById(invoices.stream().map(Invoice::getCropId).toList());
        return invoices.stream()
                .map(i -> new InvoiceResponse(i.getInvoiceId(), i.getCropId(),
                        crops.containsKey(i.getCropId()) ? crops.get(i.getCropId()).getCropName() : "Unknown",
                        i.getDealerId(), i.getFarmerId(), i.getQuantity(), i.getUnitPrice(), i.getTotalAmount(),
                        i.getInvoiceDate(), i.getPaymentMethod(), i.getPaymentStatus(), i.getTransactionId()))
                .toList();
    }

    private Map<UUID, Crop> cropsById(List<UUID> cropIds) {
        return cropRepository.findAllById(cropIds).stream()
                .collect(Collectors.toMap(Crop::getCropId, c -> c));
    }

    private Map<UUID, String> usernamesFor(List<UUID> userIds) {
        return userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(u -> u.getId(), u -> u.getUsername()));
    }
}
