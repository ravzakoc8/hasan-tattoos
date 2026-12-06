package com.hasantattoos.backend.security;

import com.hasantattoos.backend.repository.AppUserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Her istekten ÖNCE çalışan güvenlik filtresi.
 * - "Authorization: Bearer <token>" başlığı varsa token'ı Firebase ile doğrular.
 * - Geçerliyse kişiyi veritabanında arar ve rolünü (ROLE_CUSTOMER / ROLE_ADMIN) ekler.
 * - Bu bilgiyi SecurityContext'e koyar; SecurityConfig de buna bakarak
 *   "bu adrese girebilir mi" kararını verir.
 * Henüz kayıt tamamlanmamışsa (veritabanında yoksa) rolsüz giriş yapmış sayılır;
 * bu durumda sadece /api/auth/** adreslerine girebilir (kaydını tamamlamak için).
 */
public class FirebaseAuthFilter extends OncePerRequestFilter {

    private final FirebaseTokenVerifier verifier;
    private final AppUserRepository userRepository;

    public FirebaseAuthFilter(FirebaseTokenVerifier verifier, AppUserRepository userRepository) {
        this.verifier = verifier;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            verifier.verify(token).ifPresent(principal -> {
                List<SimpleGrantedAuthority> authorities = userRepository.findByFirebaseUid(principal.uid())
                        .map(user -> List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())))
                        .orElse(List.of());
                var authentication = new UsernamePasswordAuthenticationToken(principal, null, authorities);
                SecurityContextHolder.getContext().setAuthentication(authentication);
            });
        }
        chain.doFilter(request, response);     // isteği bir sonraki adıma (controller'a) ilet
    }
}
