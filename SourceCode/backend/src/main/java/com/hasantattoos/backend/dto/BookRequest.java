package com.hasantattoos.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

/** WhatsApp'ta anlaşınca admin'in girdiği randevu. */
public record BookRequest(
        @NotNull LocalDate date,
        @NotNull LocalTime time,
        @Min(1) @Max(8) int duration
) { }
