package com.cropdeal.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record CropResponse(
        UUID cropId,
        String cropName,
        String cropType,
        BigDecimal quantityInKg,
        String location,
        BigDecimal price,
        boolean isSold,
        Instant createdOn,
        UUID farmerId
) {
}
