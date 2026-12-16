package com.coinconnect.controller;

import com.coinconnect.dto.TransactionResponse;
import com.coinconnect.security.CustomUserDetails;
import com.coinconnect.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping("/my")
    public List<TransactionResponse> mine(@AuthenticationPrincipal CustomUserDetails me) {
        return transactionService.mine(me.getId());
    }

    @GetMapping("/campaign/{campaignId}")
    public List<TransactionResponse> forCampaign(@PathVariable Long campaignId,
                                                 @AuthenticationPrincipal CustomUserDetails me) {
        return transactionService.forCampaign(campaignId, me);
    }

    @GetMapping("/{id}")
    public TransactionResponse get(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails me) {
        return transactionService.get(id, me);
    }
}
