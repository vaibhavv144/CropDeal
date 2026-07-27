package com.cropdeal.dto;

import java.time.Instant;
import java.util.UUID;

public record RatingResponse(
        UUID ratingId,
        int ratingStar,
        String review,
        Instant createdOn,
        UUID dealerId,
        String dealerName,
        UUID farmerId,
        String farmerName
) {
}
