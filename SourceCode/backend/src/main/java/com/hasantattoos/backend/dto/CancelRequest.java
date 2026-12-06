package com.hasantattoos.backend.dto;

import jakarta.validation.constraints.Size;

/** İptal sebebi (isteğe bağlı). */
public record CancelRequest(@Size(max = 200) String reason) { }
