package com.hasantattoos.backend.entity;

/**
 * Siparişin durumu. Sırasıyla:
 * WAITING    → müşteri gönderdi, admin fiyat bekliyor
 * PRICE_SENT → admin fiyat gönderdi, müşteri cevap bekliyor
 * WHATSAPP   → müşteri kabul etti, WhatsApp'ta konuşuluyor
 * BOOKED     → admin onayladı, randevu takvimde (flash stoğu 1 azalır)
 * COMPLETED  → dövme yapıldı
 * CANCELLED  → reddedildi ya da anlaşılamadı
 */
public enum OrderStatus {
    WAITING,
    PRICE_SENT,
    WHATSAPP,
    BOOKED,
    COMPLETED,
    CANCELLED
}
