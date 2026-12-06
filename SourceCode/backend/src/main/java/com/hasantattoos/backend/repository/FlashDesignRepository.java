package com.hasantattoos.backend.repository;

import com.hasantattoos.backend.entity.FlashDesign;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** Ürünler (flash tasarımlar). En yeni eklenen en başta gelsin diye id'ye göre tersten sıralı. */
public interface FlashDesignRepository extends JpaRepository<FlashDesign, Long> {
    List<FlashDesign> findAllByOrderByIdDesc();
}
