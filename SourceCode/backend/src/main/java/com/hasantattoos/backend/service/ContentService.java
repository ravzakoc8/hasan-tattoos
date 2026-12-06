package com.hasantattoos.backend.service;

import com.hasantattoos.backend.dto.ContentRequest;
import com.hasantattoos.backend.entity.SiteContent;
import com.hasantattoos.backend.repository.SiteContentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

/**
 * Admin'in düzenlediği yazılar.
 * Frontend'e { "en": {...}, "tr": {...}, "all": {...} } şeklinde gönderilir
 * (frontend'deki content nesnesiyle aynı şekil).
 */
@Service
public class ContentService {

    private final SiteContentRepository contentRepository;

    public ContentService(SiteContentRepository contentRepository) {
        this.contentRepository = contentRepository;
    }

    @Transactional(readOnly = true)
    public Map<String, Map<String, String>> all() {
        Map<String, Map<String, String>> result = new HashMap<>();
        result.put("en", new HashMap<>());
        result.put("tr", new HashMap<>());
        result.put("all", new HashMap<>());
        for (SiteContent c : contentRepository.findAll()) {
            result.computeIfAbsent(c.getLang(), k -> new HashMap<>()).put(c.getContentKey(), c.getValue());
        }
        return result;
    }

    /** Varsa güncelle, yoksa yeni kayıt oluştur. */
    @Transactional
    public Map<String, Map<String, String>> save(ContentRequest r) {
        SiteContent c = contentRepository.findByLangAndContentKey(r.lang(), r.key())
                .orElseGet(() -> new SiteContent(r.lang(), r.key()));
        c.setValue(r.value());
        contentRepository.save(c);
        return all();
    }
}
