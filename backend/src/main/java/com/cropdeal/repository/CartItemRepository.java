package com.cropdeal.repository;

import com.cropdeal.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CartItemRepository extends JpaRepository<CartItem, UUID> {
    List<CartItem> findByDealerId(UUID dealerId);
    Optional<CartItem> findByDealerIdAndCropId(UUID dealerId, UUID cropId);
    void deleteByDealerId(UUID dealerId);
}
