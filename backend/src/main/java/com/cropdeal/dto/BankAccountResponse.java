package com.cropdeal.dto;

import java.time.Instant;
import java.util.UUID;

public record BankAccountResponse(
        UUID bankId,
        String accountHolderName,
        String accountNumber,
        String ifscCode,
        String bankName,
        Instant createdOn
) {
}
