package com.hasantattoos.backend.service;

import java.util.Locale;   // Türkçe Windows'ta "ADMIN" → "admın" olmasın diye

import com.hasantattoos.backend.dto.*;
import com.hasantattoos.backend.entity.AppUser;
import com.hasantattoos.backend.entity.FlashDesign;
import com.hasantattoos.backend.entity.OrderStatus;
import com.hasantattoos.backend.entity.TattooOrder;
import com.hasantattoos.backend.exception.BadRequestException;
import com.hasantattoos.backend.exception.ForbiddenException;
import com.hasantattoos.backend.exception.NotFoundException;
import com.hasantattoos.backend.repository.TattooOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Sipariş kuralları (durum geçişleri):
 *   WAITING → (admin fiyat gönderir) → PRICE_SENT
 *   PRICE_SENT → (müşteri kabul) → WHATSAPP   |   (müşteri reddeder) → CANCELLED
 *   WHATSAPP → (admin "Anlaştık" + randevu) → BOOKED, flash stoğu 1 azalır
 *   WHATSAPP → (admin "Anlaşamadık") → CANCELLED
 *   BOOKED → (dövme yapıldı) → COMPLETED
 * Sırasına uymayan bir geçiş istenirse 400 hatası verilir.
 */
@Service
public class OrderService {

    private final TattooOrderRepository orderRepository;
    private final FlashService flashService;

    public OrderService(TattooOrderRepository orderRepository, FlashService flashService) {
        this.orderRepository = orderRepository;
        this.flashService = flashService;
    }

    // ================= MÜŞTERİ =================

    /** Geçmiş siparişler (satın alma geçmişi), en yeniden eskiye. */
    @Transactional(readOnly = true)
    public List<OrderResponse> myOrders(AppUser customer) {
        return orderRepository.findByCustomerOrderByCreatedAtDesc(customer).stream().map(OrderService::toResponse).toList();
    }

    @Transactional
    public OrderResponse create(AppUser customer, OrderRequest r) {
        TattooOrder order = new TattooOrder();
        order.setCustomer(customer);
        order.setCustomerName(r.customerName().trim());
        order.setPhone(r.phone().trim());

        if ("flash".equals(r.type())) {
            if (r.flashId() == null) throw new BadRequestException("Choose a flash design");
            FlashDesign flash = flashService.find(r.flashId());
            if (flash.getStock() <= 0) throw new BadRequestException("This design is sold out");
            order.setFlashOrder(true);
            order.setFlash(flash);
            order.setDesign(flash.getName());
        } else {
            boolean hasIdea = r.idea() != null && !r.idea().isBlank();
            if (!hasIdea && r.refImage() == null) throw new BadRequestException("Describe your idea or upload a sketch");
            order.setFlashOrder(false);
            order.setDesign(hasIdea ? shorten(r.idea().trim(), 40) : "Custom design");
        }
        order.setIdea(r.idea());
        order.setRefImage(r.refImage());
        order.setSize(r.size());
        order.setPlacement(r.placement());
        order.setStyle(r.style());
        order.setPreferredDate(r.date());
        order.setNotes(r.notes());
        return toResponse(orderRepository.save(order));
    }

    /** Müşteri fiyatı kabul eder → WhatsApp'ta konuşulacak. */
    @Transactional
    public OrderResponse accept(AppUser customer, Long id) {
        TattooOrder order = findOwned(customer, id);
        requireStatus(order, OrderStatus.PRICE_SENT);
        order.setStatus(OrderStatus.WHATSAPP);
        return toResponse(order);
    }

    /** Müşteri fiyatı reddeder → sipariş iptal. */
    @Transactional
    public OrderResponse decline(AppUser customer, Long id) {
        TattooOrder order = findOwned(customer, id);
        requireStatus(order, OrderStatus.PRICE_SENT);
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancelReason("Declined by customer");
        return toResponse(order);
    }

    // ================= ADMIN =================

    @Transactional(readOnly = true)
    public List<OrderResponse> all() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream().map(OrderService::toResponse).toList();
    }

    @Transactional
    public OrderResponse sendPrice(Long id, PriceRequest r) {
        TattooOrder order = find(id);
        requireStatus(order, OrderStatus.WAITING);
        order.setPrice(r.price());
        order.setPriceNote(r.note());
        order.setStatus(OrderStatus.PRICE_SENT);
        return toResponse(order);
    }

    /** WhatsApp'ta anlaşıldı: randevu kaydedilir, flash ise stok 1 azalır. */
    @Transactional
    public OrderResponse book(Long id, BookRequest r) {
        TattooOrder order = find(id);
        requireStatus(order, OrderStatus.WHATSAPP);
        if (order.isFlashOrder() && order.getFlash() != null) {
            FlashDesign flash = order.getFlash();
            if (flash.getStock() <= 0) throw new BadRequestException("This design is sold out");
            flash.setStock(flash.getStock() - 1);
        }
        order.setApptDate(r.date());
        order.setApptTime(r.time());
        order.setApptDuration(r.duration());
        order.setStatus(OrderStatus.BOOKED);
        return toResponse(order);
    }

    /** Admin talebi reddeder ya da WhatsApp'ta anlaşılamadı. */
    @Transactional
    public OrderResponse cancel(Long id, CancelRequest r) {
        TattooOrder order = find(id);
        if (order.getStatus() != OrderStatus.WAITING && order.getStatus() != OrderStatus.WHATSAPP) {
            throw new BadRequestException("This order cannot be cancelled now");
        }
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancelReason(r == null ? null : r.reason());
        return toResponse(order);
    }

    @Transactional
    public OrderResponse complete(Long id) {
        TattooOrder order = find(id);
        requireStatus(order, OrderStatus.BOOKED);
        order.setStatus(OrderStatus.COMPLETED);
        return toResponse(order);
    }

    // ================= Yardımcılar =================

    private TattooOrder find(Long id) {
        return orderRepository.findById(id).orElseThrow(() -> new NotFoundException("Order not found"));
    }

    // Müşteri sadece kendi siparişini değiştirebilir
    private TattooOrder findOwned(AppUser customer, Long id) {
        TattooOrder order = find(id);
        if (!order.getCustomer().getId().equals(customer.getId())) throw new ForbiddenException("Not your order");
        return order;
    }

    private void requireStatus(TattooOrder order, OrderStatus expected) {
        if (order.getStatus() != expected) {
            throw new BadRequestException("Order is " + order.getStatus().name().toLowerCase(Locale.ROOT) + ", expected " + expected.name().toLowerCase(Locale.ROOT));
        }
    }

    private static String shorten(String s, int max) {
        return s.length() <= max ? s : s.substring(0, max);
    }

    public static OrderResponse toResponse(TattooOrder o) {
        AppointmentDto appt = o.getApptDate() == null ? null : new AppointmentDto(o.getApptDate(), o.getApptTime(), o.getApptDuration());
        return new OrderResponse(
                o.getId(), o.getCustomerName(), o.getCustomer().getEmail(), o.getPhone(),
                o.isFlashOrder() ? "flash" : "custom",
                o.getFlash() == null ? null : o.getFlash().getId(),
                o.getDesign(), o.getIdea(), o.getRefImage(), o.getSize(), o.getPlacement(), o.getStyle(),
                o.getPreferredDate(), o.getNotes(), o.getPrice(), o.getPriceNote(),
                o.getStatus().name().toLowerCase(Locale.ROOT), appt, o.getCancelReason(), o.getCreatedAt());
    }
}
