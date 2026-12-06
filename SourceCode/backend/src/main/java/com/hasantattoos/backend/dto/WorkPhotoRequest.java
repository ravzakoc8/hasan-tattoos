package com.hasantattoos.backend.dto;

import jakarta.validation.constraints.NotBlank;

/** My Work'e eklenen fotoğraf. */
public record WorkPhotoRequest(@NotBlank String src) { }
