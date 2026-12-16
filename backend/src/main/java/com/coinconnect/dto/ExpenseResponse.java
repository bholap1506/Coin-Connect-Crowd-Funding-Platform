package com.coinconnect.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ExpenseResponse(
        Long id, Long campaignId, BigDecimal amount, String description, String receiptUrl,
        Long createdById, String createdByName, LocalDateTime createdAt) {}
