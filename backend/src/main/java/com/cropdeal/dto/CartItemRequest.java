package com.cropdeal.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.UUID;

public record CartItemRequest(
        @NotNull UUID cropId,
        @NotNull @DecimalMin(value = "0.01", message = "Quantity must be positive") BigDecimal quantityInKg
) {
}
