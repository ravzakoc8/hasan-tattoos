package com.hasantattoos.backend.repository;

import com.hasantattoos.backend.entity.WorkPhoto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** My Work fotoğrafları — en yeni en başta. */
public interface WorkPhotoRepository extends JpaRepository<WorkPhoto, Long> {
    List<WorkPhoto> findAllByOrderByIdDesc();
}
