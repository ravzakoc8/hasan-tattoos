package com.hasantattoos.backend.service;

import com.hasantattoos.backend.dto.WorkPhotoResponse;
import com.hasantattoos.backend.entity.WorkPhoto;
import com.hasantattoos.backend.exception.NotFoundException;
import com.hasantattoos.backend.repository.WorkPhotoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** My Work fotoğrafları: listele, ekle, sil. */
@Service
public class WorkPhotoService {

    private final WorkPhotoRepository workRepository;

    public WorkPhotoService(WorkPhotoRepository workRepository) {
        this.workRepository = workRepository;
    }

    @Transactional(readOnly = true)
    public List<WorkPhotoResponse> list() {
        return workRepository.findAllByOrderByIdDesc().stream().map(w -> new WorkPhotoResponse(w.getId(), w.getImageUrl())).toList();
    }

    @Transactional
    public WorkPhotoResponse add(String src) {
        WorkPhoto w = workRepository.save(new WorkPhoto(src));
        return new WorkPhotoResponse(w.getId(), w.getImageUrl());
    }

    @Transactional
    public void delete(Long id) {
        if (!workRepository.existsById(id)) throw new NotFoundException("Photo not found");
        workRepository.deleteById(id);
    }
}
