package com.cropdeal.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "bank_accounts")
@Getter
@Setter
@NoArgsConstructor
public class BankAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID bankId;

    @Column(nullable = false, length = 100)
    private String accountHolderName;

    @Column(nullable = false, length = 50)
    private String accountNumber;

    @Column(nullable = false, length = 20)
    private String ifscCode;

    @Column(nullable = false, length = 100)
    private String bankName;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdOn;

    @Column(nullable = false, unique = true)
    private UUID userId;
}
