package com.coinconnect.controller;

import com.coinconnect.dto.ExpenseRequest;
import com.coinconnect.dto.ExpenseResponse;
import com.coinconnect.security.CustomUserDetails;
import com.coinconnect.service.ExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    @PostMapping
    public ResponseEntity<ExpenseResponse> add(@Valid @RequestBody ExpenseRequest request,
                                               @AuthenticationPrincipal CustomUserDetails me) {
        return ResponseEntity.status(HttpStatus.CREATED).body(expenseService.add(request, me));
    }

    /** Public on purpose: expense transparency is the point of the platform. */
    @GetMapping("/campaign/{campaignId}")
    public List<ExpenseResponse> forCampaign(@PathVariable Long campaignId) {
        return expenseService.forCampaign(campaignId);
    }

    @PutMapping("/{id}")
    public ExpenseResponse update(@PathVariable Long id, @Valid @RequestBody ExpenseRequest request,
                                  @AuthenticationPrincipal CustomUserDetails me) {
        return expenseService.update(id, request, me);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails me) {
        expenseService.delete(id, me);
        return ResponseEntity.noContent().build();
    }
}
