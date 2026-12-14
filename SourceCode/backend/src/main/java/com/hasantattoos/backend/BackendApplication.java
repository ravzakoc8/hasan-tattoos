package com.hasantattoos.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Uygulamanın başlangıç noktası.
 * Çalıştırınca Spring Boot bütün katmanları (controller, service,
 * repository...)
 * bulup birbirine bağlar ve http://localhost:8080 adresinde dinlemeye başlar.
 */
@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }
}
