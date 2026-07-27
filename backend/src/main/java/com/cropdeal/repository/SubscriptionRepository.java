package com.cropdeal.repository;

import com.cropdeal.entity.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SubscriptionRepository extends JpaRepository<Subscription, UUID> {
    List<Subscription> findByDealerId(UUID dealerId);
    boolean existsByDealerIdAndCropId(UUID dealerId, UUID cropId);
    void deleteByDealerId(UUID dealerId);
}
