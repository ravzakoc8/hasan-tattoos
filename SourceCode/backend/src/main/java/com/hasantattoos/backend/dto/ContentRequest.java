package com.hasantattoos.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/** Admin'in düzenlediği bir yazı. lang: "en", "tr" ya da her dil için "all". */
public record ContentRequest(
        @NotBlank @Pattern(regexp = "en|tr|all") String lang,
        @NotBlank String key,
        String value
) { }
