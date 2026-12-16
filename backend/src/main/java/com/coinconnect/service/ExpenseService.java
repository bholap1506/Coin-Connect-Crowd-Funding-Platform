package com.coinconnect.service;

import com.coinconnect.dto.ExpenseRequest;
import com.coinconnect.dto.ExpenseResponse;
import com.coinconnect.entity.Campaign;
import com.coinconnect.entity.Expense;
import com.coinconnect.entity.User;
import com.coinconnect.exception.BadRequestException;
import com.coinconnect.exception.ResourceNotFoundException;
import com.coinconnect.mapper.DonationMapper;
import com.coinconnect.repository.CampaignRepository;
import com.coinconnect.repository.ExpenseRepository;
import com.coinconnect.repository.UserRepository;
import com.coinconnect.security.CustomUserDetails;
import com.coinconnect.util.ValidationUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final CampaignRepository campaignRepository;
    private final UserRepository userRepository;

    @Transactional
    public ExpenseResponse add(ExpenseRequest request, CustomUserDetails me) {
        if (request.campaignId() == null) throw new BadRequestException("campaignId is required");
        Campaign campaign = campaignRepository.findByIdForUpdate(request.campaignId())
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found"));
        CampaignService.assertOwnerOrAdmin(campaign, me);
        assertWithinFunds(campaign, request.amount(), BigDecimal.ZERO);

        User user = userRepository.findById(me.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Expense e = new Expense();
        e.setCampaign(campaign);
        e.setAmount(request.amount());
        e.setDescription(request.description().trim());
        e.setReceiptUrl(ValidationUtils.blankToNull(request.receiptUrl()));
        e.setCreatedBy(user);
        return DonationMapper.toResponse(expenseRepository.save(e));
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponse> forCampaign(Long campaignId) {
        if (!campaignRepository.existsById(campaignId)) throw new ResourceNotFoundException("Campaign not found");
        return expenseRepository.findByCampaignIdOrderByCreatedAtDesc(campaignId).stream()
                .map(DonationMapper::toResponse).toList();
    }

    @Transactional
    public ExpenseResponse update(Long id, ExpenseRequest request, CustomUserDetails me) {
        Expense e = find(id);
        Campaign campaign = campaignRepository.findByIdForUpdate(e.getCampaign().getId()).orElseThrow();
        CampaignService.assertOwnerOrAdmin(campaign, me);
        assertWithinFunds(campaign, request.amount(), e.getAmount());
        e.setAmount(request.amount());
        e.setDescription(request.description().trim());
        e.setReceiptUrl(ValidationUtils.blankToNull(request.receiptUrl()));
        return DonationMapper.toResponse(e);
    }

    @Transactional
    public void delete(Long id, CustomUserDetails me) {
        Expense e = find(id);
        CampaignService.assertOwnerOrAdmin(e.getCampaign(), me);
        expenseRepository.delete(e);
    }

    /** Expenses can never exceed funds actually raised: remaining = successful donations - expenses. */
    private void assertWithinFunds(Campaign campaign, BigDecimal newAmount, BigDecimal replacing) {
        BigDecimal spent = expenseRepository.sumByCampaignId(campaign.getId());
        if (spent == null) spent = BigDecimal.ZERO;
        BigDecimal remaining = campaign.getRaisedAmount().subtract(spent).add(replacing);
        if (newAmount.compareTo(remaining) > 0) {
            throw new BadRequestException("Expense exceeds the remaining funds of " + remaining);
        }
    }

    private Expense find(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found"));
    }
}
