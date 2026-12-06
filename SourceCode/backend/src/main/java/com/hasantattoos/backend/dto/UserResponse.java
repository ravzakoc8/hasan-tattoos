package com.hasantattoos.backend.dto;

/**
 * DTO (Data Transfer Object): frontend'e gönderilen ya da frontend'den gelen verinin şekli.
 * Entity'yi doğrudan göndermiyoruz; sadece gerekli alanları seçiyoruz (ör. firebaseUid gitmez).
 * "record": Java'da sadece veri taşıyan sınıfı kısa yazmanın yolu (getter'lar otomatik).
 */
public record UserResponse(Long id, String email, String username, String phone, String role) { }
