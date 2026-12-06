package com.hasantattoos.backend.security;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseToken;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.FileInputStream;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;

/**
 * FIREBASE TOKEN DOĞRULAMA
 * ---------------------------------------------------------------------
 * Akış:
 * 1) Kullanıcı frontend'de e-posta + şifreyle Firebase'e giriş yapar.
 * 2) Firebase ona imzalı bir "ID token" verir.
 * 3) Frontend her istekte bu token'ı "Authorization: Bearer <token>" başlığıyla gönderir.
 * 4) Bu sınıf token'ın gerçekten Firebase tarafından verildiğini ve süresinin
 *    dolmadığını kontrol eder; geçerliyse kişinin uid ve e-postasını döndürür.
 *
 * Firebase'in gizli anahtar dosyası (serviceAccountKey.json) yoksa uygulama yine
 * açılır ama kimse giriş yapamaz; sadece herkese açık sayfalar çalışır.
 */
@Component
public class FirebaseTokenVerifier {

    private static final Logger log = LoggerFactory.getLogger(FirebaseTokenVerifier.class);

    @Value("${app.firebase.service-account}")
    private String serviceAccountPath;

    private FirebaseAuth firebaseAuth;      // null ise Firebase ayarlanmamış demektir

    // Uygulama açılırken bir kere çalışır
    @PostConstruct
    void init() {
        Path path = Path.of(serviceAccountPath);
        if (!Files.exists(path)) {
            log.warn("Firebase service account file not found at '{}'. Login is disabled until it is added.", path.toAbsolutePath());
            return;
        }
        try (InputStream in = new FileInputStream(path.toFile())) {
            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(GoogleCredentials.fromStream(in))
                    .build();
            FirebaseApp app = FirebaseApp.getApps().isEmpty() ? FirebaseApp.initializeApp(options) : FirebaseApp.getInstance();
            firebaseAuth = FirebaseAuth.getInstance(app);
            log.info("Firebase initialized.");
        } catch (Exception e) {
            log.error("Could not initialize Firebase", e);
        }
    }

    /** Token geçerliyse kişinin kimliğini, değilse boş döndürür. */
    public Optional<FirebasePrincipal> verify(String idToken) {
        if (firebaseAuth == null) return Optional.empty();
        try {
            FirebaseToken token = firebaseAuth.verifyIdToken(idToken);
            return Optional.of(new FirebasePrincipal(token.getUid(), token.getEmail()));
        } catch (Exception e) {
            // Neden reddedildiğini terminale yaz (ör. süresi dolmuş, yanlış proje, saat farkı)
            log.warn("Token rejected: {}", e.getMessage());
            return Optional.empty();       // sahte ya da süresi dolmuş token
        }
    }
}
