package com.cropdeal.dto;

public record RazorpayOrderResponse(
        String orderId,
        long amount,
        String currency,
        String key
) {
}
