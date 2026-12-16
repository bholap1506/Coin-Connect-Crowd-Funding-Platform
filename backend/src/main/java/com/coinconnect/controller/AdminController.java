package com.coinconnect.controller;

import com.coinconnect.dto.*;
import com.coinconnect.service.AdminService;
import com.coinconnect.service.CampaignService;
import com.coinconnect.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Every route here is restricted to ROLE_ADMIN in SecurityConfig. */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final CampaignService campaignService;
    private final TransactionService transactionService;

    @GetMapping("/users")
    public List<UserResponse> users() { return adminService.users(); }

    @GetMapping("/campaigns")
    public List<CampaignResponse> campaigns() { return campaignService.all(); }

    @PutMapping("/campaigns/{id}/status")
    public CampaignResponse changeStatus(@PathVariable Long id, @Valid @RequestBody CampaignStatusRequest request) {
        return campaignService.changeStatus(id, request.status());
    }

    @GetMapping("/transactions")
    public List<TransactionResponse> transactions() { return transactionService.all(); }

    @GetMapping("/stats")
    public StatsResponse stats() { return adminService.stats(); }
}
