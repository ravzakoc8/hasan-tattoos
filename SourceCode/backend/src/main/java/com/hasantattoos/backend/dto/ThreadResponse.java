package com.hasantattoos.backend.dto;

import java.util.List;

/**
 * Bir müşterinin admin'le konuşması.
 * id = müşterinin e-postası (frontend konuşmaları bununla ayırt ediyor).
 */
public record ThreadResponse(
        String id,
        Long customerId,
        String customerEmail,
        String customerName,
        boolean unreadAdmin,
        boolean unreadCustomer,
        List<MessageResponse> messages
) { }
