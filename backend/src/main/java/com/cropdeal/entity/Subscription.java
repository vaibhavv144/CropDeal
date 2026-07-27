package com.cropdeal.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "subscriptions",
        uniqueConstraints = @UniqueConstraint(columnNames = {"dealerId", "cropId"}))
@Getter
@Setter
@NoArgsConstructor
public class Subscription {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID subscriptionId;

    @Column(nullable = false)
    private UUID dealerId;

    @Column(nullable = false)
    private UUID cropId;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdOn;
}
