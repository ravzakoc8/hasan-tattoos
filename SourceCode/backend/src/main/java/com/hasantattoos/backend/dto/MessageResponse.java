package com.hasantattoos.backend.dto;

import java.time.LocalDateTime;

/** Tek bir mesaj. from: "customer" ya da "admin". */
public record MessageResponse(String from, String text, LocalDateTime at, Long flashId, String flashName) { }
