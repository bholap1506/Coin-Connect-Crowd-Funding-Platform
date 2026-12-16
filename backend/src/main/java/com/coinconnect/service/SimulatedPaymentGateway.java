package com.coinconnect.service;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/** Development gateway: every payment succeeds. Replace with a verified provider integration. */
@Component
public class SimulatedPaymentGateway implements PaymentGateway {
    @Override
    public boolean charge(String reference, BigDecimal amount) {
        return true;
    }
}
