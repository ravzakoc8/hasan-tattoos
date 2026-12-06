package com.hasantattoos.backend.dto;

import java.time.LocalDateTime;

/** Hata olduğunda frontend'e giden cevap: durum kodu + açıklama. */
public record ErrorResponse(int status, String message, LocalDateTime time) { }
