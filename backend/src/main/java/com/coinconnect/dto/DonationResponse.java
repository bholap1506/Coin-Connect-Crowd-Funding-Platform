package com.coinconnect.dto;

import com.coinconnect.enums.DonationStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DonationResponse(
        Long id, BigDecimal amount, DonationStatus status,
        Long campaignId, String campaignTitle,
        Long donorId, String donorName,
        String transactionReference, LocalDateTime donatedAt) {}
