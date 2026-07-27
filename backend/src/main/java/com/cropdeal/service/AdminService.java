package com.cropdeal.service;

import com.cropdeal.dto.InvoiceResponse;
import com.cropdeal.dto.UserSummaryResponse;
import com.cropdeal.entity.User;
import com.cropdeal.exception.BadRequestException;
import com.cropdeal.exception.NotFoundException;
import com.cropdeal.repository.BankAccountRepository;
import com.cropdeal.repository.CartItemRepository;
import com.cropdeal.repository.CropRepository;
import com.cropdeal.repository.InvoiceRepository;
import com.cropdeal.repository.RatingRepository;
import com.cropdeal.repository.SubscriptionRepository;
import com.cropdeal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final BankAccountRepository bankAccountRepository;
    private final CropRepository cropRepository;
    private final RatingRepository ratingRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final CartItemRepository cartItemRepository;
    private final InvoiceRepository invoiceRepository;
    private final DealerService dealerService;

    public List<UserSummaryResponse> getAllUsers() {
        return userRepository.findAll().stream().map(UserService::toSummary).toList();
    }

    @Transactional
    public void setUserActive(UUID userId, boolean active) {
        User user = requireUser(userId);
        user.setActive(active);
        userRepository.save(user);
    }

    @Transactional
    public void deleteUser(UUID userId, UUID currentAdminId) {
        if (userId.equals(currentAdminId)) {
            throw new BadRequestException("You cannot delete your own account");
        }
        User user = requireUser(userId);
        bankAccountRepository.deleteByUserId(userId);
        cropRepository.deleteByFarmerId(userId);
        ratingRepository.deleteByDealerId(userId);
        ratingRepository.deleteByFarmerId(userId);
        subscriptionRepository.deleteByDealerId(userId);
        cartItemRepository.deleteByDealerId(userId);
        userRepository.delete(user);
    }

    public List<InvoiceResponse> getInvoicesForUser(UUID userId) {
        requireUser(userId);
        return dealerService.toInvoiceResponses(invoiceRepository.findByDealerIdOrFarmerId(userId, userId));
    }

    public String getUserEmail(UUID userId) {
        return requireUser(userId).getEmail();
    }

    private User requireUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }
}
