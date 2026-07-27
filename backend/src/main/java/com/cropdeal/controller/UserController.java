package com.cropdeal.controller;

import com.cropdeal.dto.ApiResponse;
import com.cropdeal.dto.BankAccountRequest;
import com.cropdeal.dto.BankAccountResponse;
import com.cropdeal.dto.CropResponse;
import com.cropdeal.dto.ProfileResponse;
import com.cropdeal.dto.ProfileUpdateRequest;
import com.cropdeal.dto.UserSummaryResponse;
import com.cropdeal.entity.Crop;
import com.cropdeal.exception.NotFoundException;
import com.cropdeal.repository.CropRepository;
import com.cropdeal.security.JwtPrincipal;
import com.cropdeal.service.FarmerService;
import com.cropdeal.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final CropRepository cropRepository;

    // ---------- Bank account ----------

    @PostMapping("/users/bank-account")
    public ApiResponse<BankAccountResponse> addBankAccount(@AuthenticationPrincipal JwtPrincipal principal,
                                                           @Valid @RequestBody BankAccountRequest request) {
        return ApiResponse.ok("Bank account added", userService.addBankAccount(principal.userId(), request));
    }

    @GetMapping("/users/bank-account")
    public ApiResponse<BankAccountResponse> getBankAccount(@AuthenticationPrincipal JwtPrincipal principal) {
        return ApiResponse.ok("Bank account fetched", userService.getBankAccount(principal.userId()));
    }

    @PatchMapping("/users/bank-account/{bankId}")
    public ApiResponse<BankAccountResponse> editBankAccount(@AuthenticationPrincipal JwtPrincipal principal,
                                                            @PathVariable UUID bankId,
                                                            @Valid @RequestBody BankAccountRequest request) {
        return ApiResponse.ok("Bank account updated",
                userService.editBankAccount(principal.userId(), bankId, request));
    }

    @DeleteMapping("/users/bank-account/{bankId}")
    public ApiResponse<Void> deleteBankAccount(@AuthenticationPrincipal JwtPrincipal principal,
                                               @PathVariable UUID bankId) {
        userService.deleteBankAccount(principal.userId(), bankId);
        return ApiResponse.ok("Bank account deleted");
    }

    // ---------- Profile ----------

    @GetMapping("/users/me")
    public ApiResponse<ProfileResponse> getProfile(@AuthenticationPrincipal JwtPrincipal principal) {
        return ApiResponse.ok("Profile fetched", userService.getProfile(principal.userId()));
    }

    @PatchMapping("/users/me")
    public ApiResponse<ProfileResponse> editProfile(@AuthenticationPrincipal JwtPrincipal principal,
                                                    @RequestBody ProfileUpdateRequest request) {
        return ApiResponse.ok("Profile updated", userService.editProfile(principal.userId(), request));
    }

    // ---------- Lookups ----------

    @GetMapping("/users/{userId}")
    public ApiResponse<UserSummaryResponse> getUserById(@PathVariable UUID userId) {
        return ApiResponse.ok("User fetched", userService.getUserById(userId));
    }

    @GetMapping("/crops/{cropId}")
    public ApiResponse<CropResponse> getCropById(@PathVariable UUID cropId) {
        Crop crop = cropRepository.findById(cropId)
                .orElseThrow(() -> new NotFoundException("Crop not found"));
        return ApiResponse.ok("Crop fetched", FarmerService.toResponse(crop));
    }
}
