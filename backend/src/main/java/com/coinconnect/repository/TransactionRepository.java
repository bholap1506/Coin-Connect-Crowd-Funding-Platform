package com.coinconnect.repository;

import com.coinconnect.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Optional<Transaction> findByTransactionReference(String transactionReference);

    List<Transaction> findByDonationDonorIdOrderByCreatedAtDesc(Long donorId);

    @Query("select t from Transaction t where t.donation.campaign.id = :cid order by t.createdAt desc")
    List<Transaction> findByCampaignId(@Param("cid") Long campaignId);

    List<Transaction> findAllByOrderByCreatedAtDesc();
}
