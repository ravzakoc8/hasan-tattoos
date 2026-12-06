package com.hasantattoos.backend.repository;

import com.hasantattoos.backend.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repository katmanı: veritabanıyla konuşan katman.
 * JpaRepository'den miras aldığımız için save, findById, findAll, delete gibi
 * metotlar hazır geliyor. Aşağıdaki metotların SQL'ini Spring, metot adından üretir:
 * findByFirebaseUid → SELECT * FROM app_users WHERE firebase_uid = ?
 */
public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByFirebaseUid(String firebaseUid);
    Optional<AppUser> findByEmailIgnoreCase(String email);
}
