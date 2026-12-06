package com.hasantattoos.backend.repository;

import com.hasantattoos.backend.entity.AppUser;
import com.hasantattoos.backend.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** Mesajlar. Bir müşterinin konuşması = o müşteriye ait mesajların eskiden yeniye sırası. */
public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findByCustomerOrderByCreatedAtAsc(AppUser customer);
    List<Message> findAllByOrderByCreatedAtAsc();
    // Bu ürün hakkında soru var mı? (sorusu olan ürün silinemez)
    boolean existsByFlash(com.hasantattoos.backend.entity.FlashDesign flash);
}
