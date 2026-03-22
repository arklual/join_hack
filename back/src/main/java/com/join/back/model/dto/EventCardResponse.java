package com.join.back.model.dto;

import com.join.back.model.entity.EventType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public record EventCardResponse(
        Long id,
        String title,
        EventType type,
        String imageUrl,
        BigDecimal price,
        LocalDate eventDate,
        LocalTime eventTime,
        String city,
        boolean liked,
        boolean hasMatch
) {

    public EventCardResponse withLiked(boolean liked) {
        return new EventCardResponse(id, title, type, imageUrl, price, eventDate, eventTime, city, liked, hasMatch);
    }

    public EventCardResponse withHasMatch(boolean hasMatch) {
        return new EventCardResponse(id, title, type, imageUrl, price, eventDate, eventTime, city, liked, hasMatch);
    }
}
