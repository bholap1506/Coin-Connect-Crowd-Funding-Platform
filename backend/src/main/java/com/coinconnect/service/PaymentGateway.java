package com.coinconnect.service;

import java.math.BigDecimal;

/**
 * Seam for a real payment provider (Razorpay, Stripe...). A real implementation must confirm the payment
 * server-side (gateway API call or signed webhook) and never trust a "success" flag sent by the browser.
 */
public interface PaymentGateway {
    boolean charge(String reference, BigDecimal amount);
}
