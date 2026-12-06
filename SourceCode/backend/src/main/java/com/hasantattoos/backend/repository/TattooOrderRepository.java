package com.hasantattoos.backend.repository;

import com.hasantattoos.backend.entity.AppUser;
import com.hasantattoos.backend.entity.TattooOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** Siparişler. Hepsi en yeniden eskiye sıralı geliyor. */
public interface TattooOrderRepository extends JpaRepository<TattooOrder, Long> {
    // Müşterinin kendi siparişleri (geçmiş satın almalar sayfası)
    List<TattooOrder> findByCustomerOrderByCreatedAtDesc(AppUser customer);
    // Admin için bütün siparişler
    List<TattooOrder> findAllByOrderByCreatedAtDesc();
    // Bu ürüne ait sipariş var mı? (siparişi olan ürün silinemez)
    boolean existsByFlash(com.hasantattoos.backend.entity.FlashDesign flash);
}
