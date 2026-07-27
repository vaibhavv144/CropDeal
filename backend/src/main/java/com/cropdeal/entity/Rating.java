package com.cropdeal.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ratings")
@Getter
@Setter
@NoArgsConstructor
public class Rating {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID ratingId;

    @Column(nullable = false)
    private int ratingStar;

    @Column(nullable = false, length = 500)
    private String review;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdOn;

    @Column(nullable = false)
    private UUID dealerId;

    @Column(nullable = false)
    private UUID farmerId;
}
