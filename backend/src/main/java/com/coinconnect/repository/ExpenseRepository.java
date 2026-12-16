package com.coinconnect.repository;

import com.coinconnect.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByCampaignIdOrderByCreatedAtDesc(Long campaignId);

    /** Returns null when the campaign has no expenses yet. */
    @Query("select sum(e.amount) from Expense e where e.campaign.id = :cid")
    BigDecimal sumByCampaignId(@Param("cid") Long campaignId);
}
