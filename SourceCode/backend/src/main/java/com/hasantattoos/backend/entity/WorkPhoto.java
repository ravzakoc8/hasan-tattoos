package com.hasantattoos.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** My Work bölümündeki fotoğraflar (work_photos). Admin ekler/siler. */
@Entity
@Table(name = "work_photos")
public class WorkPhoto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "image_url", nullable = false, columnDefinition = "TEXT")
    private String imageUrl;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public WorkPhoto() { }
    public WorkPhoto(String imageUrl) { this.imageUrl = imageUrl; }

    public Long getId() { return id; }
    public String getImageUrl() { return imageUrl; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
