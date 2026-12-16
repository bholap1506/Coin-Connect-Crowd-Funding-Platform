package com.coinconnect.service;

import com.coinconnect.dto.TransactionResponse;
import com.coinconnect.entity.Campaign;
import com.coinconnect.entity.Transaction;
import com.coinconnect.exception.ResourceNotFoundException;
import com.coinconnect.exception.UnauthorizedException;
import com.coinconnect.mapper.DonationMapper;
import com.coinconnect.repository.CampaignRepository;
import com.coinconnect.repository.TransactionRepository;
import com.coinconnect.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CampaignRepository campaignRepository;

    public List<TransactionResponse> mine(Long userId) {
        return transactionRepository.findByDonationDonorIdOrderByCreatedAtDesc(userId).stream()
                .map(DonationMapper::toResponse).toList();
    }

    public TransactionResponse get(Long id, CustomUserDetails me) {
        Transaction t = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        Long donorId = t.getDonation().getDonor().getId();
        Long ownerId = t.getDonation().getCampaign().getCreator().getId();
        if (!me.isAdmin() && !me.getId().equals(donorId) && !me.getId().equals(ownerId)) {
            throw new UnauthorizedException("You cannot view this transaction");
        }
        return DonationMapper.toResponse(t);
    }

    public List<TransactionResponse> forCampaign(Long campaignId, CustomUserDetails me) {
        Campaign c = campaignRepository.findById(campaignId)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found"));
        CampaignService.assertOwnerOrAdmin(c, me);
        return transactionRepository.findByCampaignId(campaignId).stream()
                .map(DonationMapper::toResponse).toList();
    }

    public List<TransactionResponse> all() {
        return transactionRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(DonationMapper::toResponse).toList();
    }
}
