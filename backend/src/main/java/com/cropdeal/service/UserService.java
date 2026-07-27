package com.cropdeal.service;

import com.cropdeal.dto.BankAccountRequest;
import com.cropdeal.dto.BankAccountResponse;
import com.cropdeal.dto.ProfileResponse;
import com.cropdeal.dto.ProfileUpdateRequest;
import com.cropdeal.dto.UserSummaryResponse;
import com.cropdeal.entity.BankAccount;
import com.cropdeal.entity.Role;
import com.cropdeal.entity.User;
import com.cropdeal.exception.BadRequestException;
import com.cropdeal.exception.NotFoundException;
import com.cropdeal.repository.BankAccountRepository;
import com.cropdeal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private static final String NO_ACCOUNT = "No Account Available";

    private final UserRepository userRepository;
    private final BankAccountRepository bankAccountRepository;

    // ---------- Bank account ----------

    @Transactional
    public BankAccountResponse addBankAccount(UUID userId, BankAccountRequest request) {
        if (bankAccountRepository.existsByUserId(userId)) {
            throw new BadRequestException("You already have a bank account. Edit the existing one instead.");
        }
        BankAccount account = new BankAccount();
        account.setUserId(userId);
        account.setAccountHolderName(request.accountHolderName());
        account.setAccountNumber(request.accountNumber());
        account.setIfscCode(request.ifscCode());
        account.setBankName(request.bankName());
        return toResponse(bankAccountRepository.saveAndFlush(account));
    }

    public BankAccountResponse getBankAccount(UUID userId) {
        return bankAccountRepository.findByUserId(userId)
                .map(UserService::toResponse)
                .orElseThrow(() -> new NotFoundException("No bank account found. Please add one."));
    }

    @Transactional
    public BankAccountResponse editBankAccount(UUID userId, UUID bankId, BankAccountRequest request) {
        BankAccount account = bankAccountRepository.findByBankIdAndUserId(bankId, userId)
                .orElseThrow(() -> new NotFoundException("Bank account not found"));
        account.setAccountHolderName(request.accountHolderName());
        account.setAccountNumber(request.accountNumber());
        account.setIfscCode(request.ifscCode());
        account.setBankName(request.bankName());
        return toResponse(bankAccountRepository.saveAndFlush(account));
    }

    @Transactional
    public void deleteBankAccount(UUID userId, UUID bankId) {
        BankAccount account = bankAccountRepository.findByBankIdAndUserId(bankId, userId)
                .orElseThrow(() -> new NotFoundException("Bank account not found"));
        bankAccountRepository.delete(account);
    }

    // ---------- Profile ----------

    public ProfileResponse getProfile(UUID userId) {
        User user = requireUser(userId);
        return bankAccountRepository.findByUserId(userId)
                .map(bank -> new ProfileResponse(user.getUsername(), user.getEmail(), user.getPhoneNumber(),
                        bank.getBankName(), bank.getAccountNumber()))
                .orElseGet(() -> new ProfileResponse(user.getUsername(), user.getEmail(), user.getPhoneNumber(),
                        NO_ACCOUNT, NO_ACCOUNT));
    }

    @Transactional
    public ProfileResponse editProfile(UUID userId, ProfileUpdateRequest request) {
        User user = requireUser(userId);
        if (request.phoneNumber() != null && !request.phoneNumber().isBlank()) {
            user.setPhoneNumber(request.phoneNumber());
            userRepository.save(user);
        }
        bankAccountRepository.findByUserId(userId).ifPresent(bank -> {
            if (request.bankName() != null && !request.bankName().isBlank()) {
                bank.setBankName(request.bankName());
            }
            if (request.accountNumber() != null && !request.accountNumber().isBlank()) {
                bank.setAccountNumber(request.accountNumber());
            }
            bankAccountRepository.save(bank);
        });
        return getProfile(userId);
    }

    // ---------- Lookups ----------

    public UserSummaryResponse getUserById(UUID userId) {
        return toSummary(requireUser(userId));
    }

    private User requireUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }

    static UserSummaryResponse toSummary(User u) {
        return new UserSummaryResponse(u.getId(), u.getUsername(), u.getEmail(), u.getPhoneNumber(),
                u.isActive(), u.getCreatedOn(), u.getRoles().stream().map(Role::getName).toList());
    }

    static BankAccountResponse toResponse(BankAccount a) {
        return new BankAccountResponse(a.getBankId(), a.getAccountHolderName(), a.getAccountNumber(),
                a.getIfscCode(), a.getBankName(), a.getCreatedOn());
    }
}
