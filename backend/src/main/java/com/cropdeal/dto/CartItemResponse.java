package com.cropdeal.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record CartItemResponse(
        UUID cropId,
        String cropName,
        BigDecimal quantityInKg,
        BigDecimal unitPrice,
        BigDecimal lineTotal,
        UUID farmerId
) {
}
