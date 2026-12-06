package com.hasantattoos.backend.dto;

import java.time.LocalDate;

/** Ürün (flash tasarım) bilgisi — frontend'deki { id, name, img, stock, added } şekliyle aynı. */
public record FlashResponse(Long id, String name, String img, int stock, LocalDate added) { }
