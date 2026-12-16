package com.coinconnect.service;

import com.coinconnect.dto.CampaignRequest;
import com.coinconnect.dto.CampaignResponse;
import com.coinconnect.entity.Campaign;
import com.coinconnect.entity.User;
import com.coinconnect.enums.CampaignStatus;
import com.coinconnect.enums.DonationStatus;
import com.coinconnect.exception.BadRequestException;
import com.coinconnect.exception.ResourceNotFoundException;
import com.coinconnect.exception.UnauthorizedException;
import com.coinconnect.mapper.CampaignMapper;
import com.coinconnect.repository.CampaignRepository;
import com.coinconnect.repository.DonationRepository;
import com.coinconnect.repository.ExpenseRepository;
import com.coinconnect.repository.UserRepository;
import com.coinconnect.security.CustomUserDetails;
import com.coinconnect.util.ValidationUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CampaignService {

    private final CampaignRepository campaignRepository;
    private final UserRepository userRepository;
    private final DonationRepository donationRepository;
    private final ExpenseRepository expenseRepository;

    @Transactional
    public CampaignResponse createCampaign(CampaignRequest request, Long userId) {
        User creator = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        LocalDate start = request.startDate() != null ? request.startDate() : LocalDate.now();
        validateDates(start, request.endDate());
        if (request.endDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("End date must be today or later");
        }

        Campaign c = new Campaign();
        c.setTitle(request.title().trim());
        c.setDescription(request.description().trim());
        c.setTargetAmount(request.targetAmount());
        c.setImageUrl(ValidationUtils.blankToNull(request.imageUrl()));
        c.setStartDate(start);
        c.setEndDate(request.endDate());
        c.setCreator(creator);
        c.setStatus(CampaignStatus.ACTIVE);
        return toResponse(campaignRepository.save(c));
    }

    @Transactional(readOnly = true)
    public List<CampaignResponse> search(String q, CampaignStatus status) {
        String term = q == null ? "" : q.trim();
        List<Campaign> list = status == null
                ? campaignRepository.searchAll(term)
                : campaignRepository.searchByStatus(status, term);
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CampaignResponse get(Long id) {
        return toResponse(getEntity(id));
    }

    @Transactional(readOnly = true)
    public List<CampaignResponse> mine(Long userId) {
        return campaignRepository.findByCreatorIdOrderByCreatedAtDesc(userId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<CampaignResponse> all() {
        return campaignRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional
    public CampaignResponse update(Long id, CampaignRequest request, CustomUserDetails me) {
        Campaign c = getEntity(id);
        assertOwnerOrAdmin(c, me);
        if (request.targetAmount().compareTo(c.getRaisedAmount()) < 0) {
            throw new BadRequestException("Target cannot be lower than the amount already raised");
        }
        LocalDate start = request.startDate() != null ? request.startDate() : c.getStartDate();
        validateDates(start, request.endDate());

        c.setTitle(request.title().trim());
        c.setDescription(request.description().trim());
        c.setTargetAmount(request.targetAmount());
        c.setImageUrl(ValidationUtils.blankToNull(request.imageUrl()));
        c.setStartDate(start);
        c.setEndDate(request.endDate());
        return toResponse(c);
    }

    @Transactional
    public void delete(Long id, CustomUserDetails me) {
        Campaign c = getEntity(id);
        assertOwnerOrAdmin(c, me);
        if (donationRepository.existsByCampaignId(id)) {
            throw new BadRequestException("A campaign with donations cannot be deleted. Close it instead.");
        }
        campaignRepository.delete(c);
    }

    @Transactional
    public CampaignResponse changeStatus(Long id, CampaignStatus status) {
        Campaign c = getEntity(id);
        c.setStatus(status);
        return toResponse(c);
    }

    @Transactional
    public CampaignResponse close(Long id, CustomUserDetails me) {
        Campaign c = getEntity(id);
        assertOwnerOrAdmin(c, me);
        c.setStatus(CampaignStatus.CLOSED);
        return toResponse(c);
    }

    // ---- helpers shared with other services

    public Campaign getEntity(Long id) {
        return campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign " + id + " not found"));
    }

    public static void assertOwnerOrAdmin(Campaign c, CustomUserDetails me) {
        if (!me.isAdmin() && !c.getCreator().getId().equals(me.getId())) {
            throw new UnauthorizedException("Only the campaign owner can do this");
        }
    }

    public CampaignResponse toResponse(Campaign c) {
        BigDecimal spent = expenseRepository.sumByCampaignId(c.getId());
        if (spent == null) spent = BigDecimal.ZERO;
        long donors = donationRepository.countDonors(c.getId(), DonationStatus.SUCCESS);
        return CampaignMapper.toResponse(c, spent, donors);
    }

    private void validateDates(LocalDate start, LocalDate end) {
        if (end.isBefore(start)) throw new BadRequestException("End date cannot be before the start date");
    }
}
