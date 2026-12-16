package com.coinconnect.dto;

import java.math.BigDecimal;

public record StatsResponse(
        long totalUsers, long totalCampaigns, long activeCampaigns,
        long successfulDonations, BigDecimal totalRaised) {}
