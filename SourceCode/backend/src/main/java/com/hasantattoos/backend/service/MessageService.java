package com.hasantattoos.backend.service;

import com.hasantattoos.backend.dto.MessageRequest;
import com.hasantattoos.backend.dto.MessageResponse;
import com.hasantattoos.backend.dto.ThreadResponse;
import com.hasantattoos.backend.entity.AppUser;
import com.hasantattoos.backend.entity.Message;
import com.hasantattoos.backend.exception.NotFoundException;
import com.hasantattoos.backend.repository.AppUserRepository;
import com.hasantattoos.backend.repository.MessageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Mesaj kuralları (ürün soruları dahil):
 * - Her müşterinin admin'le tek konuşması var.
 * - Müşterinin yazdığı mesaj admin için "okunmamış", admin'in cevabı müşteri için "okunmamış" başlar.
 * - Konuşmalar en son mesajı en yeni olan en üstte olacak şekilde sıralanır.
 */
@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final AppUserRepository userRepository;
    private final FlashService flashService;

    public MessageService(MessageRepository messageRepository, AppUserRepository userRepository, FlashService flashService) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.flashService = flashService;
    }

    // ================= MÜŞTERİ =================

    @Transactional(readOnly = true)
    public ThreadResponse myThread(AppUser customer) {
        return toThread(customer, messageRepository.findByCustomerOrderByCreatedAtAsc(customer));
    }

    /** Müşteri mesaj ya da ürün sorusu gönderir. */
    @Transactional
    public ThreadResponse sendAsCustomer(AppUser customer, MessageRequest r) {
        Message m = new Message();
        m.setCustomer(customer);
        m.setFromAdmin(false);
        m.setText(r.text().trim());
        if (r.flashId() != null) m.setFlash(flashService.find(r.flashId()));   // ürün sorusu
        m.setReadByCustomer(true);
        messageRepository.save(m);
        return myThread(customer);
    }

    @Transactional
    public void markReadByCustomer(AppUser customer) {
        messageRepository.findByCustomerOrderByCreatedAtAsc(customer).forEach(m -> m.setReadByCustomer(true));
    }

    // ================= ADMIN =================

    /** Bütün konuşmalar, müşteriye göre gruplanmış. */
    @Transactional(readOnly = true)
    public List<ThreadResponse> allThreads() {
        Map<AppUser, List<Message>> grouped = new LinkedHashMap<>();
        for (Message m : messageRepository.findAllByOrderByCreatedAtAsc()) {
            grouped.computeIfAbsent(m.getCustomer(), k -> new java.util.ArrayList<>()).add(m);
        }
        return grouped.entrySet().stream()
                .map(e -> toThread(e.getKey(), e.getValue()))
                .sorted(Comparator.comparing((ThreadResponse th) -> th.messages().get(th.messages().size() - 1).at()).reversed())
                .toList();
    }

    /** Admin bir müşteriye cevap yazar. */
    @Transactional
    public ThreadResponse reply(Long customerId, MessageRequest r) {
        AppUser customer = userRepository.findById(customerId).orElseThrow(() -> new NotFoundException("Customer not found"));
        Message m = new Message();
        m.setCustomer(customer);
        m.setFromAdmin(true);
        m.setText(r.text().trim());
        m.setReadByAdmin(true);
        messageRepository.save(m);
        return toThread(customer, messageRepository.findByCustomerOrderByCreatedAtAsc(customer));
    }

    @Transactional
    public void markReadByAdmin(Long customerId) {
        AppUser customer = userRepository.findById(customerId).orElseThrow(() -> new NotFoundException("Customer not found"));
        messageRepository.findByCustomerOrderByCreatedAtAsc(customer).forEach(m -> m.setReadByAdmin(true));
    }

    // ================= Dönüştürme =================

    private ThreadResponse toThread(AppUser customer, List<Message> messages) {
        List<MessageResponse> list = messages.stream().map(m -> new MessageResponse(
                m.isFromAdmin() ? "admin" : "customer",
                m.getText(),
                m.getCreatedAt(),
                m.getFlash() == null ? null : m.getFlash().getId(),
                m.getFlash() == null ? null : m.getFlash().getName()
        )).toList();
        boolean unreadAdmin = messages.stream().anyMatch(m -> !m.isReadByAdmin());
        boolean unreadCustomer = messages.stream().anyMatch(m -> !m.isReadByCustomer());
        return new ThreadResponse(customer.getEmail(), customer.getId(), customer.getEmail(), customer.getUsername(),
                unreadAdmin, unreadCustomer, list);
    }
}
