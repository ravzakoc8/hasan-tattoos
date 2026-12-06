package com.hasantattoos.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Admin yeni ürün eklerken: isim, görsel ve stok adedi (en az 1). */
public record FlashRequest(
        @NotBlank @Size(max = 80) String name,
        @NotBlank String img,
        @Min(1) int stock
) { }
