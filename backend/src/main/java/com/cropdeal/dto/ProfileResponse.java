package com.cropdeal.dto;

public record ProfileResponse(
        String userName,
        String email,
        String phoneNumber,
        String bankName,
        String accountNumber
) {
}
