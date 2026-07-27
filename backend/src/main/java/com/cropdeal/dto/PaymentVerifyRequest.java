package com.cropdeal.dto;

import jakarta.validation.constraints.NotBlank;

public record PaymentVerifyRequest(
        @NotBlank String paymentId,
        @NotBlank String orderId,
        @NotBlank String signature
) {
}
