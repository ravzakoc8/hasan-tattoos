package com.hasantattoos.backend.security;

import com.hasantattoos.backend.entity.AppUser;
import com.hasantattoos.backend.exception.ForbiddenException;
import com.hasantattoos.backend.repository.AppUserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * "Şu an istek atan kişi kim?" sorusunun cevabı.
 * Filtrenin SecurityContext'e koyduğu bilgiyi okur.
 */
@Component
public class CurrentUser {

    private final AppUserRepository userRepository;

    public CurrentUser(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /** Firebase kimliği (uid + e-posta). Kayıt tamamlanmamış olsa da döner. */
    public FirebasePrincipal principal() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof FirebasePrincipal principal)) {
            throw new ForbiddenException("Not logged in");
        }
        return principal;
    }

    /** Veritabanındaki kullanıcı. Kayıt tamamlanmamışsa hata. */
    public AppUser user() {
        return userRepository.findByFirebaseUid(principal().uid())
                .orElseThrow(() -> new ForbiddenException("Registration is not completed"));
    }
}
