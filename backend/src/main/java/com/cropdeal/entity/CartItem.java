package com.cropdeal.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "cart_items",
        uniqueConstraints = @UniqueConstraint(columnNames = {"dealerId", "cropId"}))
@Getter
@Setter
@NoArgsConstructor
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID dealerId;

    @Column(nullable = false)
    private UUID cropId;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal quantityInKg;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdOn;
}
