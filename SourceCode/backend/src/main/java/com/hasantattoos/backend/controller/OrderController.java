package com.hasantattoos.backend.controller;

import com.hasantattoos.backend.dto.*;
import com.hasantattoos.backend.security.CurrentUser;
import com.hasantattoos.backend.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Siparişler.
 * Müşteri:
 *   GET   /api/orders/my              → geçmiş siparişlerim (tarihleriyle)
 *   POST  /api/orders                 → sipariş ver
 *   PATCH /api/orders/{id}/accept     → fiyatı kabul et
 *   PATCH /api/orders/{id}/decline    → fiyatı reddet
 * Admin:
 *   GET   /api/admin/orders           → bütün siparişler
 *   PATCH /api/admin/orders/{id}/price    → fiyat gönder
 *   PATCH /api/admin/orders/{id}/book     → WhatsApp'ta anlaşıldı, randevu ver
 *   PATCH /api/admin/orders/{id}/cancel   → reddet / anlaşılamadı
 *   PATCH /api/admin/orders/{id}/complete → dövme yapıldı
 */
@RestController
public class OrderController {

    private final OrderService orderService;
    private final CurrentUser currentUser;

    public OrderController(OrderService orderService, CurrentUser currentUser) {
        this.orderService = orderService;
        this.currentUser = currentUser;
    }

    // ---------- Müşteri ----------
    @GetMapping("/api/orders/my")
    public List<OrderResponse> myOrders() {
        return orderService.myOrders(currentUser.user());
    }

    @PostMapping("/api/orders")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse create(@Valid @RequestBody OrderRequest request) {
        return orderService.create(currentUser.user(), request);
    }

    @PatchMapping("/api/orders/{id}/accept")
    public OrderResponse accept(@PathVariable Long id) {
        return orderService.accept(currentUser.user(), id);
    }

    @PatchMapping("/api/orders/{id}/decline")
    public OrderResponse decline(@PathVariable Long id) {
        return orderService.decline(currentUser.user(), id);
    }

    // ---------- Admin ----------
    @GetMapping("/api/admin/orders")
    public List<OrderResponse> all() {
        return orderService.all();
    }

    @PatchMapping("/api/admin/orders/{id}/price")
    public OrderResponse sendPrice(@PathVariable Long id, @Valid @RequestBody PriceRequest request) {
        return orderService.sendPrice(id, request);
    }

    @PatchMapping("/api/admin/orders/{id}/book")
    public OrderResponse book(@PathVariable Long id, @Valid @RequestBody BookRequest request) {
        return orderService.book(id, request);
    }

    @PatchMapping("/api/admin/orders/{id}/cancel")
    public OrderResponse cancel(@PathVariable Long id, @Valid @RequestBody(required = false) CancelRequest request) {
        return orderService.cancel(id, request);
    }

    @PatchMapping("/api/admin/orders/{id}/complete")
    public OrderResponse complete(@PathVariable Long id) {
        return orderService.complete(id);
    }
}
