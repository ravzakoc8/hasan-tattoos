package com.hasantattoos.backend.controller;

import com.hasantattoos.backend.dto.RegisterRequest;
import com.hasantattoos.backend.dto.UserResponse;
import com.hasantattoos.backend.security.CurrentUser;
import com.hasantattoos.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

/**
 * CONTROLLER katmanı: frontend'in istek attığı adresler (endpoint).
 * Controller iş yapmaz; isteği alır, Service'e iletir, cevabı JSON olarak döndürür.
 *
 *   GET  /api/auth/me        → giriş yapan kişinin bilgileri
 *   POST /api/auth/register  → kayıt (kullanıcı adı + telefon)
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final CurrentUser currentUser;

    public AuthController(UserService userService, CurrentUser currentUser) {
        this.userService = userService;
        this.currentUser = currentUser;
    }

    @GetMapping("/me")
    public UserResponse me() {
        return userService.me(currentUser.principal());
    }

    // @Valid: RegisterRequest'teki @NotBlank gibi kurallar kontrol edilsin
    @PostMapping("/register")
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        return userService.register(currentUser.principal(), request);
    }
}
