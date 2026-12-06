package com.fingerprint.demo.visit;

import com.fingerprint.demo.event.Event;
import com.fingerprint.demo.event.EventService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

/**
 * Чтение визитов для админ-панели.
 *
 * <p>Поля мероприятия разворачиваются в плоские {@code event_slug}/{@code event_name};
 * для прямого захода они остаются {@code null}. {@code raw_data} хранится в БД
 * строкой, но в API отдаётся как JSON-объект.
 */
@Slf4j
@Service
public class VisitService {

    private final VisitRepository visitRepository;
    private final EventService eventService;
    private final ObjectMapper objectMapper;

    public VisitService(VisitRepository visitRepository,
                        EventService eventService,
                        ObjectMapper objectMapper) {
        this.visitRepository = visitRepository;
        this.eventService = eventService;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<VisitDto> findAll() {
        return visitRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDto)
                .toList();
    }

    private VisitDto toDto(Visit visit) {
        Event event = visit.getEvent();
        String eventSlug = event != null ? event.getSlug() : null;
        String eventName = event != null ? event.getName() : null;

        return new VisitDto(
                visit.getId(),
                eventSlug,
                eventName,
                eventSlug != null ? eventService.buildPublicUrl(eventSlug) : null,
                visit.getFingerprintHash(),
                parseRawData(visit.getRawData()),
                toInstant(visit.getCreatedAt()));
    }

    private JsonNode parseRawData(String rawData) {
        if (rawData == null || rawData.isBlank()) {
            return objectMapper.createObjectNode();
        }
        try {
            return objectMapper.readTree(rawData);
        } catch (JacksonException ex) {
            log.warn("Invalid raw_data JSON in visit: {}", ex.getOriginalMessage());
            return objectMapper.createObjectNode();
        }
    }

    private static Instant toInstant(LocalDateTime value) {
        return value == null ? null : value.atZone(ZoneId.systemDefault()).toInstant();
    }
}
