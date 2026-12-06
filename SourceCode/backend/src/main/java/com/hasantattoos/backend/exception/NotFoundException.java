package com.hasantattoos.backend.exception;

/** Aranan kayıt yok (ör. olmayan bir sipariş numarası) → 404 */
public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) { super(message); }
}
