package com.hasantattoos.backend.controller;

import com.hasantattoos.backend.dto.FlashRequest;
import com.hasantattoos.backend.dto.FlashResponse;
import com.hasantattoos.backend.dto.StockChangeRequest;
import com.hasantattoos.backend.service.FlashService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Ürünler (flash tasarımlar).
 *   GET    /api/flashes                   → herkes: ürün listesi
 *   POST   /api/admin/flashes             → admin: ÜRÜN EKLEME
 *   PATCH  /api/admin/flashes/{id}/stock  → admin: STOK ADEDİ DEĞİŞTİRME (+1 / -1)
 *   DELETE /api/admin/flashes/{id}        → admin: ürün silme
 */
@RestController
public class FlashController {

    private final FlashService flashService;

    public FlashController(FlashService flashService) {
        this.flashService = flashService;
    }

    @GetMapping("/api/flashes")
    public List<FlashResponse> list() {
        return flashService.list();
    }

    @PostMapping("/api/admin/flashes")
    @ResponseStatus(HttpStatus.CREATED)
    public FlashResponse add(@Valid @RequestBody FlashRequest request) {
        return flashService.add(request);
    }

    @PatchMapping("/api/admin/flashes/{id}/stock")
    public FlashResponse changeStock(@PathVariable Long id, @RequestBody StockChangeRequest request) {
        return flashService.changeStock(id, request.delta());
    }

    @DeleteMapping("/api/admin/flashes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        flashService.delete(id);
    }
}
