package com.hasantattoos.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Gönderilen mesaj. flashId doluysa mesaj o ürün hakkında bir sorudur. */
public record MessageRequest(
        @NotBlank @Size(max = 2000) String text,
        Long flashId
) { }
