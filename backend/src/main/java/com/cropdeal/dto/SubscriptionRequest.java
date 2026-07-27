package com.cropdeal.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record SubscriptionRequest(@NotNull UUID cropId) {
}
