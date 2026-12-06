package com.hasantattoos.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Kullanıcı tablosu (app_users).
 * Şifre burada TUTULMAZ: şifreyi Firebase saklıyor ve kontrol ediyor.
 * Biz sadece Firebase'in verdiği kimliği (firebaseUid) ve kişinin bilgilerini tutuyoruz.
 * Tablo adı "users" değil çünkü "user" PostgreSQL'de ayrılmış bir kelime.
 */
@Entity
@Table(name = "app_users")
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)   // id'yi veritabanı otomatik artırır
    private Long id;

    @Column(name = "firebase_uid", nullable = false, unique = true)
    private String firebaseUid;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String username;

    private String phone;

    @Enumerated(EnumType.STRING)                           // veritabanına "CUSTOMER"/"ADMIN" yazı olarak kaydedilir
    @Column(nullable = false)
    private Role role = Role.CUSTOMER;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public String getFirebaseUid() { return firebaseUid; }
    public void setFirebaseUid(String firebaseUid) { this.firebaseUid = firebaseUid; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
