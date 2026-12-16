package com.coinconnect.repository;

import com.coinconnect.entity.Campaign;
import com.coinconnect.enums.CampaignStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CampaignRepository extends JpaRepository<Campaign, Long> {

    List<Campaign> findByCreatorIdOrderByCreatedAtDesc(Long creatorId);

    @Query("select c from Campaign c where lower(c.title) like lower(concat('%', :q, '%')) " +
            "or lower(c.description) like lower(concat('%', :q, '%')) order by c.createdAt desc")
    List<Campaign> searchAll(@Param("q") String q);

    @Query("select c from Campaign c where c.status = :status and (lower(c.title) like lower(concat('%', :q, '%')) " +
            "or lower(c.description) like lower(concat('%', :q, '%'))) order by c.createdAt desc")
    List<Campaign> searchByStatus(@Param("status") CampaignStatus status, @Param("q") String q);

    List<Campaign> findAllByOrderByCreatedAtDesc();

    long countByStatus(CampaignStatus status);

    /** Row lock so two simultaneous donations cannot overwrite each other's total. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Campaign c where c.id = :id")
    Optional<Campaign> findByIdForUpdate(@Param("id") Long id);
}
