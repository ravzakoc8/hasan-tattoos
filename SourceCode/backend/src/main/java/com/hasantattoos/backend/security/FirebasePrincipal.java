package com.hasantattoos.backend.security;

/**
 * Giriş yapmış kişinin Firebase'den gelen kimliği.
 * uid: Firebase'in her kullanıcıya verdiği benzersiz kimlik
 * email: kişinin e-postası
 */
public record FirebasePrincipal(String uid, String email) { }
