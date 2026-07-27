package com.cropdeal.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record CropRequest(
        @NotBlank String cropName,
        @NotBlank String cropType,
        @NotNull @DecimalMin(value = "0.01", message = "Quantity must be positive") BigDecimal quantityInKg,
        @NotBlank String location,
        @NotNull @DecimalMin(value = "0.01", message = "Price must be positive") BigDecimal price
) {
}
