package com.hasantattoos.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * SİPARİŞ tablosu (orders) — müşterinin satın alma geçmişi.
 * Sınıf adı "Order" değil çünkü ORDER, SQL'de ayrılmış bir kelime (ORDER BY).
 *
 * İlişkiler:
 *   customer → AppUser     (çok sipariş, bir müşteri: ManyToOne)
 *   flash    → FlashDesign (özel tasarımda boş kalır)
 */
@Entity
@Table(name = "orders")
public class TattooOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private AppUser customer;

    // Siparişteki ad ve telefon (müşteri formda değiştirebiliyor)
    @Column(name = "customer_name", nullable = false)
    private String customerName;

    @Column(nullable = false)
    private String phone;

    @Column(name = "is_flash", nullable = false)
    private boolean flashOrder;            // true = flash, false = özel tasarım

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "flash_id")
    private FlashDesign flash;

    @Column(nullable = false)
    private String design;                 // gösterilecek kısa ad: flash'ın adı ya da fikrin başı

    @Column(columnDefinition = "TEXT")
    private String idea;                   // özel tasarım açıklaması

    @Column(name = "ref_image", columnDefinition = "TEXT")
    private String refImage;               // özel tasarım için yüklenen referans görsel

    private String size;                   // small / medium / large
    private String placement;              // forearm, wrist, ...
    private String style;                  // bw / color

    @Column(name = "preferred_date")
    private LocalDate preferredDate;

    @Column(columnDefinition = "TEXT")
    private String notes;

    private BigDecimal price;

    @Column(name = "price_note")
    private String priceNote;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status = OrderStatus.WAITING;

    // Randevu (admin "Anlaştık" deyince dolar)
    @Column(name = "appt_date")
    private LocalDate apptDate;

    @Column(name = "appt_time")
    private LocalTime apptTime;

    @Column(name = "appt_duration")
    private Integer apptDuration;          // saat

    @Column(name = "cancel_reason")
    private String cancelReason;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public AppUser getCustomer() { return customer; }
    public void setCustomer(AppUser customer) { this.customer = customer; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public boolean isFlashOrder() { return flashOrder; }
    public void setFlashOrder(boolean flashOrder) { this.flashOrder = flashOrder; }
    public FlashDesign getFlash() { return flash; }
    public void setFlash(FlashDesign flash) { this.flash = flash; }
    public String getDesign() { return design; }
    public void setDesign(String design) { this.design = design; }
    public String getIdea() { return idea; }
    public void setIdea(String idea) { this.idea = idea; }
    public String getRefImage() { return refImage; }
    public void setRefImage(String refImage) { this.refImage = refImage; }
    public String getSize() { return size; }
    public void setSize(String size) { this.size = size; }
    public String getPlacement() { return placement; }
    public void setPlacement(String placement) { this.placement = placement; }
    public String getStyle() { return style; }
    public void setStyle(String style) { this.style = style; }
    public LocalDate getPreferredDate() { return preferredDate; }
    public void setPreferredDate(LocalDate preferredDate) { this.preferredDate = preferredDate; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public String getPriceNote() { return priceNote; }
    public void setPriceNote(String priceNote) { this.priceNote = priceNote; }
    public OrderStatus getStatus() { return status; }
    public void setStatus(OrderStatus status) { this.status = status; }
    public LocalDate getApptDate() { return apptDate; }
    public void setApptDate(LocalDate apptDate) { this.apptDate = apptDate; }
    public LocalTime getApptTime() { return apptTime; }
    public void setApptTime(LocalTime apptTime) { this.apptTime = apptTime; }
    public Integer getApptDuration() { return apptDuration; }
    public void setApptDuration(Integer apptDuration) { this.apptDuration = apptDuration; }
    public String getCancelReason() { return cancelReason; }
    public void setCancelReason(String cancelReason) { this.cancelReason = cancelReason; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
