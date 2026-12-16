package com.coinconnect.controller;

import com.coinconnect.dto.DonationRequest;
import com.coinconnect.dto.DonationResponse;
import com.coinconnect.security.CustomUserDetails;
import com.coinconnect.service.DonationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donations")
@RequiredArgsConstructor
public class DonationController {

    private final DonationService donationService;

    @PostMapping
    public ResponseEntity<DonationResponse> donate(@Valid @RequestBody DonationRequest request,
                                                   @AuthenticationPrincipal CustomUserDetails me) {
        return ResponseEntity.status(HttpStatus.CREATED).body(donationService.donate(request, me.getId()));
    }

    @GetMapping("/my")
    public List<DonationResponse> mine(@AuthenticationPrincipal CustomUserDetails me) {
        return donationService.mine(me.getId());
    }

    @GetMapping("/campaign/{campaignId}")
    public List<DonationResponse> forCampaign(@PathVariable Long campaignId,
                                              @AuthenticationPrincipal CustomUserDetails me) {
        return donationService.forCampaign(campaignId, me);
    }

    @GetMapping("/{id}")
    public DonationResponse get(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails me) {
        return donationService.get(id, me);
    }
}
