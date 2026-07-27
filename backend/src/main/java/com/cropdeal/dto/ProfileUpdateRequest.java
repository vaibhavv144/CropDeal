package com.cropdeal.dto;

public record ProfileUpdateRequest(
        String phoneNumber,
        String bankName,
        String accountNumber
) {
}
