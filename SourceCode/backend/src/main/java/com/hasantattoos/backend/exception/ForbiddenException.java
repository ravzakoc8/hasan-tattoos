package com.hasantattoos.backend.exception;

/** Kişinin bu işi yapmaya yetkisi yok (ör. başkasının siparişini değiştirmek) → 403 */
public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) { super(message); }
}
