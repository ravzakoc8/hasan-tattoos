package com.hasantattoos.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Sipariş bilgisi — frontend'in kullandığı alan adlarıyla.
 * status küçük harfle gider: "waiting", "price_sent", "whatsapp", "booked", "completed", "cancelled"
 * type: "flash" ya da "custom"
 */
public record OrderResponse(
        Long id,
        String customer,
        String email,
        String phone,
        String type,
        Long flashId,
        String design,
        String idea,
        String refImage,
        String size,
        String placement,
        String style,
        LocalDate date,
        String notes,
        BigDecimal price,
        String priceNote,
        String status,
        AppointmentDto appt,
        String reason,
        LocalDateTime createdAt
) { }
