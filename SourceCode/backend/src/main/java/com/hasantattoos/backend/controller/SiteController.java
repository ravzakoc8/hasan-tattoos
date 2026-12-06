package com.hasantattoos.backend.controller;

import com.hasantattoos.backend.dto.ContentRequest;
import com.hasantattoos.backend.dto.WorkPhotoRequest;
import com.hasantattoos.backend.dto.WorkPhotoResponse;
import com.hasantattoos.backend.service.ContentService;
import com.hasantattoos.backend.service.WorkPhotoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Ana sayfanın admin tarafından düzenlenen kısımları.
 *   GET    /api/content             → herkes: düzenlenmiş yazılar
 *   PUT    /api/admin/content       → admin: bir yazıyı kaydet
 *   GET    /api/work                → herkes: My Work fotoğrafları
 *   POST   /api/admin/work          → admin: fotoğraf ekle
 *   DELETE /api/admin/work/{id}     → admin: fotoğraf sil
 */
@RestController
public class SiteController {

    private final ContentService contentService;
    private final WorkPhotoService workService;

    public SiteController(ContentService contentService, WorkPhotoService workService) {
        this.contentService = contentService;
        this.workService = workService;
    }

    @GetMapping("/api/content")
    public Map<String, Map<String, String>> content() {
        return contentService.all();
    }

    @PutMapping("/api/admin/content")
    public Map<String, Map<String, String>> saveContent(@Valid @RequestBody ContentRequest request) {
        return contentService.save(request);
    }

    @GetMapping("/api/work")
    public List<WorkPhotoResponse> work() {
        return workService.list();
    }

    @PostMapping("/api/admin/work")
    @ResponseStatus(HttpStatus.CREATED)
    public WorkPhotoResponse addWork(@Valid @RequestBody WorkPhotoRequest request) {
        return workService.add(request.src());
    }

    @DeleteMapping("/api/admin/work/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteWork(@PathVariable Long id) {
        workService.delete(id);
    }
}
