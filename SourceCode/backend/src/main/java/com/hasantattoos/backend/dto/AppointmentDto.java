package com.hasantattoos.backend.dto;

import java.time.LocalDate;
import java.time.LocalTime;

/** Randevu bilgisi: tarih, saat, süre (saat). */
public record AppointmentDto(LocalDate date, LocalTime time, Integer duration) { }
