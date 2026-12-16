package com.coinconnect.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/** paymentReference is an idempotency key: sending the same one twice never credits twice. */
public record DonationRequest(
        @NotNull Long campaignId,
        @NotNull @DecimalMin(value = "1.00", message = "Minimum donation is 1") BigDecimal amount,
        @Size(max = 100) String paymentReference) {}
