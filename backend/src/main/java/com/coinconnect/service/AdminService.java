package com.coinconnect.service;

import com.coinconnect.dto.StatsResponse;
import com.coinconnect.dto.UserResponse;
import com.coinconnect.enums.CampaignStatus;
import com.coinconnect.enums.DonationStatus;
import com.coinconnect.mapper.UserMapper;
import com.coinconnect.repository.CampaignRepository;
import com.coinconnect.repository.DonationRepository;
import com.coinconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminService {

    private final UserRepository userRepository;
    private final CampaignRepository campaignRepository;
    private final DonationRepository donationRepository;

    public List<UserResponse> users() {
        return userRepository.findAll().stream().map(UserMapper::toResponse).toList();
    }

    public StatsResponse stats() {
        BigDecimal raised = donationRepository.sumByStatus(DonationStatus.SUCCESS);
        return new StatsResponse(
                userRepository.count(),
                campaignRepository.count(),
                campaignRepository.countByStatus(CampaignStatus.ACTIVE),
                donationRepository.countByStatus(DonationStatus.SUCCESS),
                raised == null ? BigDecimal.ZERO : raised);
    }
}
