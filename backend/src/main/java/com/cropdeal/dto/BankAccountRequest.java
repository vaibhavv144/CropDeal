package com.cropdeal.dto;

import jakarta.validation.constraints.NotBlank;

public record BankAccountRequest(
        @NotBlank String accountHolderName,
        @NotBlank String accountNumber,
        @NotBlank String ifscCode,
        @NotBlank String bankName
) {
}
