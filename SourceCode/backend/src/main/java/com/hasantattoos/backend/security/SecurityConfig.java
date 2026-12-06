package com.hasantattoos.backend.security;

import com.hasantattoos.backend.repository.AppUserRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * SECURITY katmanı: hangi adrese kim girebilir?
 *
 *   Herkes (giriş gerekmez):   GET /api/flashes, /api/work, /api/content
 *   Giriş yapmış herkes:       /api/auth/**  (kendi bilgisi, kayıt)
 *   Sadece müşteri:            /api/orders/**, /api/messages/**
 *   Sadece admin:              /api/admin/**
 *
 * Oturum (session) tutulmuyor (STATELESS): her istek kendi token'ını taşıyor.
 * CSRF koruması kapalı çünkü çerez değil token kullanıyoruz.
 */
@Configuration
public class SecurityConfig {

    private static final Logger log = LoggerFactory.getLogger(SecurityConfig.class);

    @Value("${app.cors-origins}")
    private String corsOrigins;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                   FirebaseTokenVerifier verifier,
                                                   AppUserRepository userRepository) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(Customizer.withDefaults())
            .httpBasic(AbstractHttpConfigurer::disable)
            .formLogin(AbstractHttpConfigurer::disable)
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/flashes", "/api/work", "/api/content").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/orders/**", "/api/messages/**").hasRole("CUSTOMER")
                .requestMatchers("/api/auth/**").authenticated()
                .anyRequest().authenticated())
            // Giriş yapmamışsa 401, yetkisi yoksa 403 döndür
            .exceptionHandling(e -> e
                .authenticationEntryPoint((req, res, ex) -> {
                    log.warn("401 Unauthorized: {} {}", req.getMethod(), req.getRequestURI());
                    res.sendError(HttpServletResponse.SC_UNAUTHORIZED);
                })
                .accessDeniedHandler((req, res, ex) -> {
                    log.warn("403 Forbidden: {} {}", req.getMethod(), req.getRequestURI());
                    res.sendError(HttpServletResponse.SC_FORBIDDEN);
                }))
            // Firebase filtresini Spring'in kendi giriş filtresinden önce çalıştır
            .addFilterBefore(new FirebaseAuthFilter(verifier, userRepository), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /** CORS: tarayıcı, frontend'in (localhost:5173) backend'e (localhost:8080) istek atmasına izin versin. */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        // "Pattern" kullanıyoruz: http://localhost:* yazınca 5173, 5174... hepsine izin verilir
        config.setAllowedOriginPatterns(Arrays.stream(corsOrigins.split(",")).map(String::trim).toList());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
