package com.hasantattoos.backend.controller;

import com.hasantattoos.backend.dto.MessageRequest;
import com.hasantattoos.backend.dto.ThreadResponse;
import com.hasantattoos.backend.security.CurrentUser;
import com.hasantattoos.backend.service.MessageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Mesajlar ve ürün soruları.
 * Müşteri:
 *   GET   /api/messages/my       → admin'le konuşmam
 *   POST  /api/messages          → mesaj / ürün sorusu gönder (flashId doluysa ürün sorusu)
 *   PATCH /api/messages/my/read  → cevapları okudum
 * Admin:
 *   GET   /api/admin/messages                    → bütün konuşmalar
 *   POST  /api/admin/messages/{customerId}       → müşteriye cevap ver
 *   PATCH /api/admin/messages/{customerId}/read  → konuşmayı okudum
 */
@RestController
public class MessageController {

    private final MessageService messageService;
    private final CurrentUser currentUser;

    public MessageController(MessageService messageService, CurrentUser currentUser) {
        this.messageService = messageService;
        this.currentUser = currentUser;
    }

    // ---------- Müşteri ----------
    @GetMapping("/api/messages/my")
    public ThreadResponse myThread() {
        return messageService.myThread(currentUser.user());
    }

    @PostMapping("/api/messages")
    @ResponseStatus(HttpStatus.CREATED)
    public ThreadResponse send(@Valid @RequestBody MessageRequest request) {
        return messageService.sendAsCustomer(currentUser.user(), request);
    }

    @PatchMapping("/api/messages/my/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markRead() {
        messageService.markReadByCustomer(currentUser.user());
    }

    // ---------- Admin ----------
    @GetMapping("/api/admin/messages")
    public List<ThreadResponse> allThreads() {
        return messageService.allThreads();
    }

    @PostMapping("/api/admin/messages/{customerId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ThreadResponse reply(@PathVariable Long customerId, @Valid @RequestBody MessageRequest request) {
        return messageService.reply(customerId, request);
    }

    @PatchMapping("/api/admin/messages/{customerId}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markReadByAdmin(@PathVariable Long customerId) {
        messageService.markReadByAdmin(customerId);
    }
}
