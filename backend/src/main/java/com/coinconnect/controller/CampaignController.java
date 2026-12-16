package com.coinconnect.controller;

import com.coinconnect.dto.CampaignRequest;
import com.coinconnect.dto.CampaignResponse;
import com.coinconnect.enums.CampaignStatus;
import com.coinconnect.security.CustomUserDetails;
import com.coinconnect.service.CampaignService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/campaigns")
@RequiredArgsConstructor
public class CampaignController {

    private final CampaignService campaignService;

    @GetMapping
    public List<CampaignResponse> list(@RequestParam(required = false) String q,
                                       @RequestParam(required = false) CampaignStatus status) {
        return campaignService.search(q, status);
    }

    @GetMapping("/my")
    public List<CampaignResponse> mine(@AuthenticationPrincipal CustomUserDetails me) {
        return campaignService.mine(me.getId());
    }

    @GetMapping("/{id}")
    public CampaignResponse get(@PathVariable Long id) {
        return campaignService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CAMPAIGN_CREATOR','ADMIN')")
    public ResponseEntity<CampaignResponse> create(@Valid @RequestBody CampaignRequest request,
                                                   @AuthenticationPrincipal CustomUserDetails me) {
        return ResponseEntity.status(HttpStatus.CREATED).body(campaignService.createCampaign(request, me.getId()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('CAMPAIGN_CREATOR','ADMIN')")
    public CampaignResponse update(@PathVariable Long id, @Valid @RequestBody CampaignRequest request,
                                   @AuthenticationPrincipal CustomUserDetails me) {
        return campaignService.update(id, request, me);
    }

    @PutMapping("/{id}/close")
    @PreAuthorize("hasAnyRole('CAMPAIGN_CREATOR','ADMIN')")
    public CampaignResponse close(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails me) {
        return campaignService.close(id, me);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('CAMPAIGN_CREATOR','ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails me) {
        campaignService.delete(id, me);
        return ResponseEntity.noContent().build();
    }
}
