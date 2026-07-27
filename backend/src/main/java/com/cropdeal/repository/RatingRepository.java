package com.cropdeal.repository;

import com.cropdeal.entity.Rating;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RatingRepository extends JpaRepository<Rating, UUID> {
    List<Rating> findByDealerId(UUID dealerId);
    List<Rating> findByFarmerId(UUID farmerId);
    Optional<Rating> findByRatingIdAndDealerId(UUID ratingId, UUID dealerId);
    void deleteByDealerId(UUID dealerId);
    void deleteByFarmerId(UUID farmerId);
}
