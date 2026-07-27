package com.cropdeal.dto;

import java.time.Instant;
import java.util.UUID;

public record SubscriptionResponse(
        UUID subscriptionId,
        UUID cropId,
        String cropName,
        String farmerName,
        Instant createdOn
) {
}
