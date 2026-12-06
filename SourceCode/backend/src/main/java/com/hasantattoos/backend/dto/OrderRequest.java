package com.hasantattoos.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Müşterinin sipariş formu.
 * type: "flash" ya da "custom". Flash ise flashId dolu olmalı (Service kontrol eder).
 */
public record OrderRequest(
        @NotBlank @Size(max = 60) String customerName,
        @NotBlank @Size(max = 30) String phone,
        @NotBlank @Pattern(regexp = "flash|custom") String type,
        Long flashId,
        @Size(max = 2000) String idea,
        String refImage,
        @NotBlank String size,
        @NotBlank String placement,
        @NotBlank String style,
        LocalDate date,
        @Size(max = 2000) String notes
) { }
