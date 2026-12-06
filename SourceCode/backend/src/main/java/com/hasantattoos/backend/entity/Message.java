package com.hasantattoos.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * MESAJ tablosu (messages) — ürün soruları dahil bütün mesajlar.
 * Her müşterinin admin'le tek bir konuşması var; o konuşma = customer'ı aynı olan mesajlar.
 * fromAdmin: mesajı admin mi yazdı (true) yoksa müşteri mi (false).
 * flash: mesaj bir ürün hakkında soruysa o ürün, değilse boş.
 */
@Entity
@Table(name = "messages")
public class Message {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private AppUser customer;

    @Column(name = "from_admin", nullable = false)
    private boolean fromAdmin;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String text;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "flash_id")
    private FlashDesign flash;

    // Okundu bilgisi: admin'in ve müşterinin "okunmamış" işaretleri için
    @Column(name = "read_by_admin", nullable = false)
    private boolean readByAdmin;

    @Column(name = "read_by_customer", nullable = false)
    private boolean readByCustomer;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public AppUser getCustomer() { return customer; }
    public void setCustomer(AppUser customer) { this.customer = customer; }
    public boolean isFromAdmin() { return fromAdmin; }
    public void setFromAdmin(boolean fromAdmin) { this.fromAdmin = fromAdmin; }
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
    public FlashDesign getFlash() { return flash; }
    public void setFlash(FlashDesign flash) { this.flash = flash; }
    public boolean isReadByAdmin() { return readByAdmin; }
    public void setReadByAdmin(boolean readByAdmin) { this.readByAdmin = readByAdmin; }
    public boolean isReadByCustomer() { return readByCustomer; }
    public void setReadByCustomer(boolean readByCustomer) { this.readByCustomer = readByCustomer; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
