package com.cropdeal.dto;

import jakarta.validation.constraints.NotBlank;

public record PurchaseRequest(@NotBlank String paymentMethod) {
}
