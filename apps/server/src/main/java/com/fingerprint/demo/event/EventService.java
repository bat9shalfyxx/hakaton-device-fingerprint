package com.fingerprint.demo.event;

import com.fingerprint.demo.common.exception.ApiException;
import com.fingerprint.demo.visit.Visit;
import com.fingerprint.demo.visit.VisitRepository;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.UriUtils;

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
    private final VisitRepository visitRepository;
    private final String publicBaseUrl;

    public EventService(
            EventRepository eventRepository,
            VisitRepository visitRepository,
            @Value("${app.public-base-url}") String publicBaseUrl) {
        this.eventRepository = eventRepository;
        this.visitRepository = visitRepository;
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
            throw new ApiException(HttpStatus.BAD_REQUEST, Map.of("detail", "Request body is required"));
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

        Event event = Event.builder().name(name).slug(slug).build();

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
     * Удаляет мероприятие, сохраняя историю визитов.
     *
     * <p>Визиты не удаляются: у них обнуляется {@code event}, поэтому в API они
     * становятся «прямыми заходами» с {@code event_slug = null} и
     * {@code event_name = null}. Визиты сохраняются до удаления мероприятия,
     * чтобы не нарушить внешний ключ. Операция атомарна.
     *
     * @throws ApiException 404, если мероприятия с таким id нет
     */
    @Transactional
    public void delete(Long id) {
        Event event = eventRepository
                .findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, Map.of("detail", "Event not found")));

        List<Visit> visits = visitRepository.findByEventId(id);
        for (Visit visit : visits) {
            visit.setEvent(null);
        }
        visitRepository.saveAll(visits);

        eventRepository.delete(event);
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
