package com.cropdeal.repository;

import com.cropdeal.entity.BankAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface BankAccountRepository extends JpaRepository<BankAccount, UUID> {
    Optional<BankAccount> findByUserId(UUID userId);
    Optional<BankAccount> findByBankIdAndUserId(UUID bankId, UUID userId);
    boolean existsByUserId(UUID userId);
    void deleteByUserId(UUID userId);
}
