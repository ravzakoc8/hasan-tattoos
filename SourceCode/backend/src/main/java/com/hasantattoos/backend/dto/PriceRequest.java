package com.hasantattoos.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/** Admin'in gönderdiği fiyat ve müşteriye not. */
public record PriceRequest(
        @NotNull @Positive BigDecimal price,
        @Size(max = 200) String note
) { }
