package com.coinconnect.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CampaignRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank String description,
        @NotNull @DecimalMin(value = "1.00", message = "Target amount must be at least 1") BigDecimal targetAmount,
        @Size(max = 500) String imageUrl,
        LocalDate startDate,
        @NotNull LocalDate endDate) {}
