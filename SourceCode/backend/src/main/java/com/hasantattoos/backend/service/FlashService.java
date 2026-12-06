package com.hasantattoos.backend.service;

import com.hasantattoos.backend.dto.FlashRequest;
import com.hasantattoos.backend.dto.FlashResponse;
import com.hasantattoos.backend.entity.FlashDesign;
import com.hasantattoos.backend.exception.BadRequestException;
import com.hasantattoos.backend.exception.NotFoundException;
import com.hasantattoos.backend.repository.FlashDesignRepository;
import com.hasantattoos.backend.repository.MessageRepository;
import com.hasantattoos.backend.repository.TattooOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Ürün (flash tasarım) kuralları:
 * - Stok 0'ın altına inemez.
 * - Siparişi ya da sorusu olan ürün silinemez (geçmiş kayıtlar bozulmasın);
 *   onun yerine stoğu 0 yapılır.
 */
@Service
public class FlashService {

    private final FlashDesignRepository flashRepository;
    private final TattooOrderRepository orderRepository;
    private final MessageRepository messageRepository;

    public FlashService(FlashDesignRepository flashRepository, TattooOrderRepository orderRepository, MessageRepository messageRepository) {
        this.flashRepository = flashRepository;
        this.orderRepository = orderRepository;
        this.messageRepository = messageRepository;
    }

    @Transactional(readOnly = true)
    public List<FlashResponse> list() {
        return flashRepository.findAllByOrderByIdDesc().stream().map(FlashService::toResponse).toList();
    }

    public FlashDesign find(Long id) {
        return flashRepository.findById(id).orElseThrow(() -> new NotFoundException("Flash design not found"));
    }

    @Transactional
    public FlashResponse add(FlashRequest request) {
        FlashDesign flash = new FlashDesign();
        flash.setName(request.name().trim());
        flash.setImageUrl(request.img());
        flash.setStock(request.stock());
        return toResponse(flashRepository.save(flash));
    }

    @Transactional
    public FlashResponse changeStock(Long id, int delta) {
        FlashDesign flash = find(id);
        flash.setStock(Math.max(0, flash.getStock() + delta));
        return toResponse(flash);   // @Transactional sayesinde değişiklik otomatik kaydedilir
    }

    @Transactional
    public void delete(Long id) {
        FlashDesign flash = find(id);
        if (orderRepository.existsByFlash(flash) || messageRepository.existsByFlash(flash)) {
            throw new BadRequestException("This design has orders or questions. Set its stock to 0 instead of deleting it.");
        }
        flashRepository.delete(flash);
    }

    public static FlashResponse toResponse(FlashDesign f) {
        return new FlashResponse(f.getId(), f.getName(), f.getImageUrl(), f.getStock(), f.getCreatedAt());
    }
}
