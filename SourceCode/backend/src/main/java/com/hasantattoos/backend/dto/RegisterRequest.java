package com.hasantattoos.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Kayıt olurken frontend'in gönderdiği ek bilgiler.
 * E-posta ve şifre Firebase'e gidiyor; buraya sadece kullanıcı adı ve telefon geliyor.
 * @NotBlank: boş olamaz. Kurala uymazsa istek 400 hatasıyla geri döner.
 */
public record RegisterRequest(
        @NotBlank @Size(max = 60) String username,
        @NotBlank @Size(max = 30) String phone
) { }
