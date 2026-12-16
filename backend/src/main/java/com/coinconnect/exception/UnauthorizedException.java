package com.coinconnect.exception;

/** Thrown when a signed-in user tries to act on something they do not own (HTTP 403). */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) { super(message); }
}
