package com.coinconnect.mapper;

import com.coinconnect.dto.DonationResponse;
import com.coinconnect.dto.ExpenseResponse;
import com.coinconnect.dto.TransactionResponse;
import com.coinconnect.entity.Donation;
import com.coinconnect.entity.Expense;
import com.coinconnect.entity.Transaction;

public final class DonationMapper {
    private DonationMapper() {}

    public static DonationResponse toResponse(Donation d, String transactionReference) {
        return new DonationResponse(d.getId(), d.getAmount(), d.getStatus(),
                d.getCampaign().getId(), d.getCampaign().getTitle(),
                d.getDonor().getId(), d.getDonor().getName(),
                transactionReference, d.getDonatedAt());
    }

    public static TransactionResponse toResponse(Transaction t) {
        Donation d = t.getDonation();
        return new TransactionResponse(t.getId(), t.getTransactionReference(), d.getId(),
                d.getCampaign().getId(), d.getCampaign().getTitle(),
                t.getAmount(), t.getTransactionType(), t.getStatus(), t.getCreatedAt());
    }

    public static ExpenseResponse toResponse(Expense e) {
        return new ExpenseResponse(e.getId(), e.getCampaign().getId(), e.getAmount(), e.getDescription(),
                e.getReceiptUrl(), e.getCreatedBy().getId(), e.getCreatedBy().getName(), e.getCreatedAt());
    }
}
