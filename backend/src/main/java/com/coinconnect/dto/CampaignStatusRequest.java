package com.coinconnect.dto;

import com.coinconnect.enums.CampaignStatus;
import jakarta.validation.constraints.NotNull;

public record CampaignStatusRequest(@NotNull CampaignStatus status) {}
