package com.join.back.parser.service;

import com.join.back.model.entity.Event;
import com.join.back.model.entity.EventSource;
import com.join.back.model.entity.EventStatus;
import com.join.back.model.entity.EventType;
import com.join.back.model.entity.Tag;
import com.join.back.parser.dto.RawExternalEvent;
import com.join.back.service.TagService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Normalizes raw external events to internal Event entities.
 * Handles category mapping, price parsing, and validation.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EventNormalizerService {

    private final CategoryMapper categoryMapper;
    private final PriceParser priceParser;
    private final TagService tagService;

    /**
     * Converts a raw external event to an Event entity.
     * Returns null if the event fails validation.
     *
     * @param raw raw event from external source
     * @return normalized Event entity, or null if invalid
     */
    public Event normalize(RawExternalEvent raw) {
        // Validate required fields
        if (!isValid(raw)) {
            return null;
        }

        // Map category
        EventType type = mapCategory(raw);

        // Parse price
        java.math.BigDecimal price = null;
        if (raw.getRawPrice() != null) {
            price = priceParser.parsePrice(raw.getRawPrice());
        } else if (raw.getMinPrice() != null) {
            price = raw.getMinPrice();
        }

        // Determine status (sources like KUDAGO and TIMEPAD auto-approve)
        EventStatus status = determineStatus(raw.getSource());

        // Build tags from source categories
        Set<Tag> tags = buildTags(raw);

        return Event.builder()
                .title(raw.getTitle())
                .description(raw.getDescription())
                .type(type)
                .imageUrl(raw.getImageUrl())
                .price(price)
                .eventDate(raw.getEventDate())
                .eventTime(raw.getEventTime())
                .ticketUrl(raw.getTicketUrl())
                .city(raw.getCity())
                .source(raw.getSource())
                .externalId(raw.getExternalId())
                .status(status)
                .createdAt(LocalDateTime.now())
                .tags(tags)
                .build();
    }

    private boolean isValid(RawExternalEvent raw) {
        if (raw.getTitle() == null || raw.getTitle().isBlank()) {
            log.warn("Skipping event from {} with id={}: missing title",
                    raw.getSource(), raw.getExternalId());
            return false;
        }
        if (raw.getEventDate() == null) {
            log.warn("Skipping event from {} with id={}: missing date",
                    raw.getSource(), raw.getExternalId());
            return false;
        }
        // Allow events from yesterday (1-day tolerance)
        if (raw.getEventDate().isBefore(LocalDate.now().minusDays(1))) {
            log.warn("Skipping event from {} with id={}: event date {} is in the past",
                    raw.getSource(), raw.getExternalId(), raw.getEventDate());
            return false;
        }
        if (raw.getCity() == null || raw.getCity().isBlank()) {
            log.warn("Skipping event from {} with id={}: missing city",
                    raw.getSource(), raw.getExternalId());
            return false;
        }
        return true;
    }

    /**
     * Builds Tag entities from raw categories of the external event.
     * Creates tags that don't yet exist in the database.
     */
    private Set<Tag> buildTags(RawExternalEvent raw) {
        List<String> categories = raw.getRawCategories();
        if (categories == null || categories.isEmpty()) {
            return new HashSet<>();
        }
        Set<Tag> tags = new HashSet<>();
        for (String category : categories) {
            if (category != null && !category.isBlank()) {
                try {
                    Tag tag = tagService.findOrCreate(category.trim());
                    tags.add(tag);
                } catch (Exception e) {
                    log.warn("Failed to create tag for category '{}': {}", category, e.getMessage());
                }
            }
        }
        return tags;
    }

    private EventType mapCategory(RawExternalEvent raw) {
        if (raw.getSource() == EventSource.KUDAGO) {
            return categoryMapper.mapKudaGoCategories(raw.getRawCategories());
        } else if (raw.getSource() == EventSource.TIMEPAD) {
            return categoryMapper.mapTimepadCategories(raw.getRawCategories());
        }
        return EventType.FESTIVAL; // fallback
    }

    private EventStatus determineStatus(EventSource source) {
        return switch (source) {
            case KUDAGO, TIMEPAD, CULTURE_RU, YANDEX_AFISHA, TBANK_AFISHA -> EventStatus.ACTIVE;
            case TELEGRAM -> EventStatus.NEEDS_REVIEW;
            case MANUAL -> EventStatus.ACTIVE;
        };
    }
}
