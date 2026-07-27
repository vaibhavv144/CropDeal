package com.cropdeal.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record UserSummaryResponse(
        UUID id,
        String userName,
        String email,
        String phoneNumber,
        boolean isActive,
        Instant createdOn,
        List<String> roles
) {
}
