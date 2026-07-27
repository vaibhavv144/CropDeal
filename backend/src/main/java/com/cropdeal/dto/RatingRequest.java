package com.cropdeal.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record RatingRequest(
        @NotNull UUID farmerId,
        @Min(1) @Max(5) int ratingStar,
        @NotBlank @Size(max = 500) String review
) {
}
