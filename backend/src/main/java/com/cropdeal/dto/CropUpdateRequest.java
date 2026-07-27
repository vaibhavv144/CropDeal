package com.cropdeal.dto;

import java.math.BigDecimal;

public record CropUpdateRequest(
        String cropName,
        String cropType,
        BigDecimal quantityInKg,
        String location,
        BigDecimal price
) {
}
