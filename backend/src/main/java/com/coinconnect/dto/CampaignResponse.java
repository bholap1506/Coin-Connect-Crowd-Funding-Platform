package com.coinconnect.dto;

import com.coinconnect.enums.CampaignStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record CampaignResponse(
        Long id, String title, String description,
        BigDecimal targetAmount, BigDecimal raisedAmount, BigDecimal spentAmount, BigDecimal remainingFunds,
        int progressPercent, long donorCount, String imageUrl,
        LocalDate startDate, LocalDate endDate, CampaignStatus status,
        Long creatorId, String creatorName, LocalDateTime createdAt) {}
