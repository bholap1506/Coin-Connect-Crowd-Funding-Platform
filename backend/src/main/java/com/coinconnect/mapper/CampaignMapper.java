package com.coinconnect.mapper;

import com.coinconnect.dto.CampaignResponse;
import com.coinconnect.entity.Campaign;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class CampaignMapper {
    private CampaignMapper() {}

    public static CampaignResponse toResponse(Campaign c, BigDecimal spent, long donorCount) {
        BigDecimal raised = c.getRaisedAmount();
        int progress = c.getTargetAmount().signum() == 0 ? 0
                : raised.multiply(BigDecimal.valueOf(100)).divide(c.getTargetAmount(), 0, RoundingMode.DOWN).intValue();
        return new CampaignResponse(
                c.getId(), c.getTitle(), c.getDescription(),
                c.getTargetAmount(), raised, spent, raised.subtract(spent),
                Math.min(progress, 100), donorCount, c.getImageUrl(),
                c.getStartDate(), c.getEndDate(), c.getStatus(),
                c.getCreator().getId(), c.getCreator().getName(), c.getCreatedAt());
    }
}
