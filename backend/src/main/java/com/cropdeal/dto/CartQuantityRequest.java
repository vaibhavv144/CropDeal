package com.cropdeal.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record CartQuantityRequest(
        @NotNull @DecimalMin(value = "0.01", message = "Quantity must be positive") BigDecimal quantityInKg
) {
}
