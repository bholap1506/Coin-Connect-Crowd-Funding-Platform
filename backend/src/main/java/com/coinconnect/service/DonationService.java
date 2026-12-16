package com.coinconnect.service;

import com.coinconnect.dto.DonationRequest;
import com.coinconnect.dto.DonationResponse;
import com.coinconnect.entity.Campaign;
import com.coinconnect.entity.Donation;
import com.coinconnect.entity.Transaction;
import com.coinconnect.entity.User;
import com.coinconnect.enums.CampaignStatus;
import com.coinconnect.enums.DonationStatus;
import com.coinconnect.enums.TransactionType;
import com.coinconnect.exception.BadRequestException;
import com.coinconnect.exception.ResourceNotFoundException;
import com.coinconnect.exception.UnauthorizedException;
import com.coinconnect.mapper.DonationMapper;
import com.coinconnect.repository.CampaignRepository;
import com.coinconnect.repository.DonationRepository;
import com.coinconnect.repository.TransactionRepository;
import com.coinconnect.repository.UserRepository;
import com.coinconnect.security.CustomUserDetails;
import com.coinconnect.util.Constants;
import com.coinconnect.util.ValidationUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DonationService {

    private final DonationRepository donationRepository;
    private final CampaignRepository campaignRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final PaymentGateway paymentGateway;

    /**
     * Donation workflow: idempotency check, lock campaign, validate, charge, then record donation,
     * transaction and (only on success) the new campaign total, all in one database transaction.
     */
    @Transactional
    public DonationResponse donate(DonationRequest request, Long donorId) {
        String reference = ValidationUtils.blankToNull(request.paymentReference());

        // 1. Idempotency: the same payment reference never credits twice.
        if (reference != null) {
            Optional<Transaction> existing = transactionRepository.findByTransactionReference(reference);
            if (existing.isPresent()) {
                Donation d = existing.get().getDonation();
                if (!d.getDonor().getId().equals(donorId)) {
                    throw new BadRequestException("This payment reference is already in use");
                }
                return DonationMapper.toResponse(d, reference);
            }
        } else {
            reference = Constants.TRANSACTION_PREFIX + UUID.randomUUID();
        }

        // 2. Lock + validate the campaign
        Campaign campaign = campaignRepository.findByIdForUpdate(request.campaignId())
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found"));
        if (campaign.getStatus() != CampaignStatus.ACTIVE) {
            throw new BadRequestException("This campaign is not accepting donations");
        }
        if (campaign.getEndDate() != null && campaign.getEndDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("This campaign has ended");
        }
        User donor = userRepository.findById(donorId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // 3. Charge
        boolean paid = paymentGateway.charge(reference, request.amount());
        DonationStatus status = paid ? DonationStatus.SUCCESS : DonationStatus.FAILED;

        // 4. Record donation + transaction
        Donation donation = new Donation();
        donation.setAmount(request.amount());
        donation.setDonor(donor);
        donation.setCampaign(campaign);
        donation.setStatus(status);
        donation = donationRepository.save(donation);

        Transaction tx = new Transaction();
        tx.setTransactionReference(reference);
        tx.setDonation(donation);
        tx.setAmount(request.amount());
        tx.setTransactionType(TransactionType.CREDIT);
        tx.setStatus(status);
        transactionRepository.save(tx);

        // 5. Only successful donations move the campaign total
        if (paid) {
            campaign.setRaisedAmount(campaign.getRaisedAmount().add(request.amount()));
            if (campaign.getRaisedAmount().compareTo(campaign.getTargetAmount()) >= 0) {
                campaign.setStatus(CampaignStatus.COMPLETED);
            }
        }
        return DonationMapper.toResponse(donation, reference);
    }

    @Transactional(readOnly = true)
    public DonationResponse get(Long id, CustomUserDetails me) {
        Donation d = donationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found"));
        boolean allowed = me.isAdmin()
                || d.getDonor().getId().equals(me.getId())
                || d.getCampaign().getCreator().getId().equals(me.getId());
        if (!allowed) throw new UnauthorizedException("You cannot view this donation");
        return DonationMapper.toResponse(d, null);
    }

    @Transactional(readOnly = true)
    public List<DonationResponse> mine(Long donorId) {
        return donationRepository.findByDonorIdOrderByDonatedAtDesc(donorId).stream()
                .map(d -> DonationMapper.toResponse(d, null)).toList();
    }

    @Transactional(readOnly = true)
    public List<DonationResponse> forCampaign(Long campaignId, CustomUserDetails me) {
        Campaign c = campaignRepository.findById(campaignId)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found"));
        CampaignService.assertOwnerOrAdmin(c, me);
        return donationRepository.findByCampaignIdOrderByDonatedAtDesc(campaignId).stream()
                .map(d -> DonationMapper.toResponse(d, null)).toList();
    }
}
