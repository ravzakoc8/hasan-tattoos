package com.hasantattoos.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

/**
 * ÜRÜN tablosu (flash_designs): satılan hazır dövme tasarımları.
 * stock = bu tasarımın daha kaç kez yapılabileceği. 0 olunca sitede "Tükendi" görünür.
 */
@Entity
@Table(name = "flash_designs")
public class FlashDesign {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    // Görsel: küçültülmüş hâliyle yazı (data URL) olarak ya da "/img/flash-1.jpg" gibi bir yol olarak
    @Column(name = "image_url", nullable = false, columnDefinition = "TEXT")
    private String imageUrl;

    @Column(nullable = false)
    private int stock;

    @Column(name = "created_at", nullable = false)
    private LocalDate createdAt = LocalDate.now();

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public int getStock() { return stock; }
    public void setStock(int stock) { this.stock = stock; }
    public LocalDate getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDate createdAt) { this.createdAt = createdAt; }
}
