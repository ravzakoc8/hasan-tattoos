package com.hasantattoos.backend.repository;

import com.hasantattoos.backend.entity.SiteContent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/** Admin'in düzenlediği yazılar. Dil + anahtar ile tek bir kayıt bulunur. */
public interface SiteContentRepository extends JpaRepository<SiteContent, Long> {
    Optional<SiteContent> findByLangAndContentKey(String lang, String contentKey);
}
