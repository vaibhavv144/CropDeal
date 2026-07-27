package com.cropdeal.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RatingUpdateRequest(
        @Min(1) @Max(5) int ratingStar,
        @NotBlank @Size(max = 500) String review
) {
}
