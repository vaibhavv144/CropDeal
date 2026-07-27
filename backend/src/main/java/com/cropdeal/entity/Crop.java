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
@Table(name = "crops")
@Getter
@Setter
@NoArgsConstructor
public class Crop {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID cropId;

    @Column(nullable = false, length = 100)
    private String cropType;

    @Column(nullable = false, length = 100)
    private String cropName;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal quantityInKg;

    @Column(nullable = false, length = 200)
    private String location;

    @Column(nullable = false)
    private boolean isSold = false;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal price;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdOn;

    @Column(nullable = false)
    private UUID farmerId;
}
