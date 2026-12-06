package com.hasantattoos.backend.exception;

/** İstek kurallara uymuyor (ör. stoğu biten ürüne sipariş) → 400 */
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) { super(message); }
}
