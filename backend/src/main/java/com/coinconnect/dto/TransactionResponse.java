package com.coinconnect.dto;

import com.coinconnect.enums.DonationStatus;
import com.coinconnect.enums.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record TransactionResponse(
        Long id, String transactionReference, Long donationId,
        Long campaignId, String campaignTitle,
        BigDecimal amount, TransactionType transactionType, DonationStatus status, LocalDateTime createdAt) {}
