package com.coinconnect.repository;

import com.coinconnect.entity.Donation;
import com.coinconnect.enums.DonationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface DonationRepository extends JpaRepository<Donation, Long> {

    List<Donation> findByDonorIdOrderByDonatedAtDesc(Long donorId);

    List<Donation> findByCampaignIdOrderByDonatedAtDesc(Long campaignId);

    boolean existsByCampaignId(Long campaignId);

    @Query("select count(distinct d.donor.id) from Donation d where d.campaign.id = :cid and d.status = :status")
    long countDonors(@Param("cid") Long campaignId, @Param("status") DonationStatus status);

    @Query("select sum(d.amount) from Donation d where d.status = :status")
    BigDecimal sumByStatus(@Param("status") DonationStatus status);

    long countByStatus(DonationStatus status);
}
