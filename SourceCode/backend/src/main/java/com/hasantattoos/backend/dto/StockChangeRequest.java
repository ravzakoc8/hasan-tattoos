package com.hasantattoos.backend.dto;

/** Stok değişikliği: delta = +1 ya da -1 (admin'in − / + butonları). */
public record StockChangeRequest(int delta) { }
