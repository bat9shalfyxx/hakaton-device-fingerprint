package com.fingerprint.demo.event;

import com.fingerprint.demo.common.exception.ApiException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.UriUtils;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Бизнес-логика мероприятий.
 *
 * <p>Ссылка для QR всегда строится от {@code app.public-base-url}, чтобы QR-код
 * вёл на публичный адрес фронтенда, а не на адрес API.
 */
@Slf4j
@Service
public class EventService {

    private final EventRepository eventRepository;
    private final String publicBaseUrl;

    public EventService(EventRepository eventRepository,
                        @Value("${app.public-base-url}") String publicBaseUrl) {
        this.eventRepository = eventRepository;
        this.publicBaseUrl = publicBaseUrl == null ? "" : publicBaseUrl.replaceAll("/+$", "");
    }

    @Transactional(readOnly = true)
    public List<EventDto> findAll() {
        return eventRepository.findAll(Sort.by(Sort.Direction.ASC, "id")).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public EventDto create(CreateEventRequest request) {
        if (request == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    Map.of("detail", "Request body is required"));
        }

        String name = normalize(request.name());
        String slug = normalize(request.slug());

        Map<String, String> errors = new LinkedHashMap<>();
        if (name == null) {
            errors.put("name", "Name is required");
        }
        if (slug == null) {
            errors.put("slug", "Slug is required");
        }
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, errors);
        }

        if (eventRepository.existsBySlug(slug)) {
            throw duplicateSlug();
        }

        Event event = Event.builder()
                .name(name)
                .slug(slug)
                .build();

        try {
            event = eventRepository.saveAndFlush(event);
        } catch (DataIntegrityViolationException ex) {
            // Страховка от гонки: unique-индекс в БД мог сработать после existsBySlug.
            log.warn("Duplicate event slug '{}' rejected by database constraint", slug);
            throw duplicateSlug();
        }

        return toDto(event);
    }

    /**
     * Публичная ссылка мероприятия, которую кодирует QR.
     */
    public String buildPublicUrl(String slug) {
        String encodedSlug = UriUtils.encodePathSegment(slug, StandardCharsets.UTF_8);
        return publicBaseUrl + "/event/" + encodedSlug + "?source=qr";
    }

    private EventDto toDto(Event event) {
        return new EventDto(
                event.getId(),
                event.getName(),
                event.getSlug(),
                toInstant(event.getCreatedAt()),
                buildPublicUrl(event.getSlug()));
    }

    private static String normalize(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static Instant toInstant(LocalDateTime value) {
        return value == null ? null : value.atZone(ZoneId.systemDefault()).toInstant();
    }

    private static ApiException duplicateSlug() {
        return new ApiException(HttpStatus.BAD_REQUEST, Map.of("slug", "Slug already exists"));
    }
}
