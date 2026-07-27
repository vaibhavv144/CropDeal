package com.cropdeal.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record InvoiceResponse(
        UUID invoiceId,
        UUID cropId,
        String cropName,
        UUID dealerId,
        UUID farmerId,
        BigDecimal quantity,
        BigDecimal unitPrice,
        BigDecimal totalAmount,
        Instant invoiceDate,
        String paymentMethod,
        String paymentStatus,
        String transactionId
) {
}
