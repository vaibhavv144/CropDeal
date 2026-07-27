package com.cropdeal.repository;

import com.cropdeal.entity.Crop;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CropRepository extends JpaRepository<Crop, UUID> {
    List<Crop> findByFarmerId(UUID farmerId);
    Optional<Crop> findByCropIdAndFarmerId(UUID cropId, UUID farmerId);
    Optional<Crop> findByCropNameAndCropTypeAndLocationAndPriceAndFarmerId(
            String cropName, String cropType, String location, java.math.BigDecimal price, UUID farmerId);
    void deleteByFarmerId(UUID farmerId);
}
