package com.coinconnect.service;

import com.coinconnect.dto.DonationRequest;
import com.coinconnect.dto.DonationResponse;
import com.coinconnect.entity.Campaign;
import com.coinconnect.entity.Donation;
import com.coinconnect.entity.Transaction;
import com.coinconnect.entity.User;
import com.coinconnect.enums.CampaignStatus;
import com.coinconnect.enums.DonationStatus;
import com.coinconnect.exception.BadRequestException;
import com.coinconnect.exception.ResourceNotFoundException;
import com.coinconnect.repository.CampaignRepository;
import com.coinconnect.repository.DonationRepository;
import com.coinconnect.repository.TransactionRepository;
import com.coinconnect.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DonationServiceTest {

    @Mock DonationRepository donationRepository;
    @Mock CampaignRepository campaignRepository;
    @Mock UserRepository userRepository;
    @Mock TransactionRepository transactionRepository;
    @Mock PaymentGateway paymentGateway;
    @InjectMocks DonationService service;

    private Campaign campaign;
    private User donor;

    @BeforeEach
    void setUp() {
        User creator = new User();
        creator.setId(1L);
        creator.setName("Creator");
        donor = new User();
        donor.setId(2L);
        donor.setName("Donor");
        campaign = new Campaign();
        campaign.setId(10L);
        campaign.setTitle("Education Support");
        campaign.setCreator(creator);
        campaign.setTargetAmount(new BigDecimal("100000"));
        campaign.setRaisedAmount(new BigDecimal("20000"));
        campaign.setStatus(CampaignStatus.ACTIVE);
        campaign.setEndDate(LocalDate.now().plusDays(30));
    }

    private void stubHappyPathLookups() {
        when(campaignRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(campaign));
        when(userRepository.findById(2L)).thenReturn(Optional.of(donor));
        when(donationRepository.save(any(Donation.class))).thenAnswer(inv -> {
            Donation d = inv.getArgument(0);
            d.setId(99L);
            return d;
        });
    }

    @Test
    void successfulDonationIncreasesRaisedAmount() {
        stubHappyPathLookups();
        when(paymentGateway.charge(anyString(), any())).thenReturn(true);

        DonationResponse res = service.donate(new DonationRequest(10L, new BigDecimal("5000"), null), 2L);

        assertEquals(DonationStatus.SUCCESS, res.status());
        assertEquals(new BigDecimal("25000"), campaign.getRaisedAmount());
        verify(transactionRepository).save(any(Transaction.class));
    }

    @Test
    void failedPaymentDoesNotIncreaseRaisedAmount() {
        stubHappyPathLookups();
        when(paymentGateway.charge(anyString(), any())).thenReturn(false);

        DonationResponse res = service.donate(new DonationRequest(10L, new BigDecimal("5000"), null), 2L);

        assertEquals(DonationStatus.FAILED, res.status());
        assertEquals(new BigDecimal("20000"), campaign.getRaisedAmount());
    }

    @Test
    void closedCampaignIsRejected() {
        campaign.setStatus(CampaignStatus.CLOSED);
        when(campaignRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(campaign));

        assertThrows(BadRequestException.class,
                () -> service.donate(new DonationRequest(10L, new BigDecimal("500"), null), 2L));
        verify(donationRepository, never()).save(any());
    }

    @Test
    void unknownCampaignIsRejected() {
        when(campaignRepository.findByIdForUpdate(77L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.donate(new DonationRequest(77L, new BigDecimal("500"), null), 2L));
    }

    @Test
    void duplicatePaymentReferenceDoesNotCreditTwice() {
        Donation existingDonation = new Donation();
        existingDonation.setId(5L);
        existingDonation.setAmount(new BigDecimal("500"));
        existingDonation.setDonor(donor);
        existingDonation.setCampaign(campaign);
        existingDonation.setStatus(DonationStatus.SUCCESS);
        Transaction existing = new Transaction();
        existing.setDonation(existingDonation);
        when(transactionRepository.findByTransactionReference("PAY-1")).thenReturn(Optional.of(existing));

        DonationResponse res = service.donate(new DonationRequest(10L, new BigDecimal("500"), "PAY-1"), 2L);

        assertEquals(5L, res.id());
        assertEquals(new BigDecimal("20000"), campaign.getRaisedAmount());
        verify(paymentGateway, never()).charge(any(), any());
        verify(donationRepository, never()).save(any());
    }
}
