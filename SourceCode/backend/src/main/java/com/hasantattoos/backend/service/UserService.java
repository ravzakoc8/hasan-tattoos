package com.hasantattoos.backend.service;

import java.util.Locale;   // Türkçe Windows'ta "ADMIN" → "admın" olmasın diye

import com.hasantattoos.backend.dto.RegisterRequest;
import com.hasantattoos.backend.dto.UserResponse;
import com.hasantattoos.backend.entity.AppUser;
import com.hasantattoos.backend.entity.Role;
import com.hasantattoos.backend.exception.NotFoundException;
import com.hasantattoos.backend.repository.AppUserRepository;
import com.hasantattoos.backend.security.FirebasePrincipal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * SERVICE katmanı: iş kuralları burada.
 * Controller isteği alır → Service kuralları uygular → Repository veritabanına yazar.
 *
 * Kullanıcı kuralları:
 * - Kayıt: Firebase'de hesap açıldıktan sonra kullanıcı adı ve telefon buraya kaydedilir.
 * - Admin: application.properties'teki admin e-postasıyla giren kişi ADMIN olur.
 *   Admin kayıt ekranını kullanmaz; ilk girişte kaydı otomatik oluşturulur.
 */
@Service
public class UserService {

    private final AppUserRepository userRepository;

    @Value("${app.admin-email}")
    private String adminEmail;

    public UserService(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    private boolean isAdminEmail(String email) {
        return email != null && email.equalsIgnoreCase(adminEmail);
    }

    /** Giriş yapan kişinin bilgileri. Admin ilk kez giriyorsa kaydı burada oluşturulur. */
    @Transactional
    public UserResponse me(FirebasePrincipal principal) {
        AppUser user = userRepository.findByFirebaseUid(principal.uid()).orElse(null);
        if (user == null && isAdminEmail(principal.email())) {
            user = new AppUser();
            user.setFirebaseUid(principal.uid());
            user.setEmail(principal.email());
            user.setUsername("hasan");
            user.setRole(Role.ADMIN);
            user = userRepository.save(user);
        }
        if (user == null) throw new NotFoundException("Registration is not completed");
        return toResponse(user);
    }

    /** Kayıt: Firebase hesabı açıldıktan sonra kullanıcı adı ve telefonu kaydet. */
    @Transactional
    public UserResponse register(FirebasePrincipal principal, RegisterRequest request) {
        AppUser user = userRepository.findByFirebaseUid(principal.uid()).orElseGet(AppUser::new);
        user.setFirebaseUid(principal.uid());
        user.setEmail(principal.email());
        user.setUsername(request.username().trim());
        user.setPhone(request.phone().trim());
        user.setRole(isAdminEmail(principal.email()) ? Role.ADMIN : Role.CUSTOMER);
        return toResponse(userRepository.save(user));
    }

    public static UserResponse toResponse(AppUser u) {
        return new UserResponse(u.getId(), u.getEmail(), u.getUsername(), u.getPhone(), u.getRole().name().toLowerCase(Locale.ROOT));
    }
}
