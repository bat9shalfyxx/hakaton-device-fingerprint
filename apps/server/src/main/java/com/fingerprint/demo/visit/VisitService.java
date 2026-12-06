package com.fingerprint.demo.visit;

import com.fingerprint.demo.common.exception.ApiException;
import com.fingerprint.demo.common.util.FingerprintHasher;
import com.fingerprint.demo.event.Event;
import com.fingerprint.demo.event.EventRepository;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Создание и чтение визитов.
 *
 * <p>При создании хеш считается только по 6 полям контракта, {@code raw_data} хранится
 * как исходная JSON-строка {@code fingerprint_data} (включая неизвестные поля).
 * При чтении поля мероприятия разворачиваются в плоские {@code event_slug}/{@code event_name};
 * для прямого захода они остаются {@code null}.
 */
@Slf4j
@Service
public class VisitService {

    private final VisitRepository visitRepository;
    private final EventRepository eventRepository;
    private final ObjectMapper objectMapper;

    public VisitService(VisitRepository visitRepository, EventRepository eventRepository, ObjectMapper objectMapper) {
        this.visitRepository = visitRepository;
        this.eventRepository = eventRepository;
        this.objectMapper = objectMapper;
    }

    /**
     * Создаёт визит по контракту {@code POST /api/visits/}.
     *
     * @throws ApiException 400 при невалидных данных или неизвестном {@code event_slug}
     */
    @Transactional
    public CreateVisitResponse create(CreateVisitRequest request) {
        if (request == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, Map.of("detail", "Request body is required"));
        }

        FingerprintPayload fingerprint = validateFingerprintData(request.fingerprintData());
        Event event = resolveEvent(request.eventSlug());

        String fingerprintHash = FingerprintHasher.calculateHash(
                fingerprint.platform(),
                fingerprint.screenWidth(),
                fingerprint.screenHeight(),
                fingerprint.devicePixelRatio(),
                fingerprint.hardwareConcurrency(),
                fingerprint.deviceMemory());

        Visit visit = Visit.builder()
                .event(event)
                .fingerprintHash(fingerprintHash)
                .rawData(objectMapper.writeValueAsString(request.fingerprintData()))
                .build();

        Visit saved = visitRepository.saveAndFlush(visit);
        return CreateVisitResponse.ok(saved.getId(), fingerprintHash);
    }

    @Transactional(readOnly = true)
    public List<VisitDto> findAll() {
        return visitRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDto)
                .toList();
    }

    private Event resolveEvent(String rawSlug) {
        if (rawSlug == null) {
            return null;
        }
        String slug = rawSlug.trim();
        if (slug.isEmpty()) {
            return null;
        }
        return eventRepository
                .findBySlug(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, Map.of("event_slug", "Event not found")));
    }

    private FingerprintPayload validateFingerprintData(JsonNode data) {
        if (data == null || data.isNull()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, Map.of("fingerprint_data", "Fingerprint data is required"));
        }
        if (!data.isObject()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST, Map.of("fingerprint_data", "Fingerprint data must be an object"));
        }

        Map<String, String> errors = new LinkedHashMap<>();

        requiredText(data, "user_agent", "User agent", errors);
        Integer screenWidth = requiredInteger(data, "screen_width", "Screen width", errors);
        Integer screenHeight = requiredInteger(data, "screen_height", "Screen height", errors);
        Double devicePixelRatio = requiredNumber(data, "device_pixel_ratio", "Device pixel ratio", errors);
        Integer hardwareConcurrency = optionalInteger(data, "hardware_concurrency", "Hardware concurrency", errors);
        Integer deviceMemory = optionalInteger(data, "device_memory", "Device memory", errors);
        String platform = requiredText(data, "platform", "Platform", errors);
        requiredText(data, "language", "Language", errors);
        requiredText(data, "timezone", "Timezone", errors);
        requiredBoolean(data, "touch_support", "Touch support", errors);

        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, errors);
        }

        return new FingerprintPayload(
                platform, screenWidth, screenHeight, devicePixelRatio, hardwareConcurrency, deviceMemory);
    }

    private static String requiredText(JsonNode data, String field, String label, Map<String, String> errors) {
        JsonNode node = data.get(field);
        if (node == null || node.isNull()) {
            errors.putIfAbsent(field, label + " is required");
            return null;
        }
        if (!node.isTextual()) {
            errors.putIfAbsent(field, label + " must be a string");
            return null;
        }
        return node.textValue();
    }

    private static Integer requiredInteger(JsonNode data, String field, String label, Map<String, String> errors) {
        JsonNode node = data.get(field);
        if (node == null || node.isNull()) {
            errors.putIfAbsent(field, label + " is required");
            return null;
        }
        if (!isInt(node)) {
            errors.putIfAbsent(field, label + " must be an integer");
            return null;
        }
        return node.intValue();
    }

    private static Integer optionalInteger(JsonNode data, String field, String label, Map<String, String> errors) {
        JsonNode node = data.get(field);
        if (node == null || node.isNull()) {
            return null;
        }
        if (!isInt(node)) {
            errors.putIfAbsent(field, label + " must be an integer or null");
            return null;
        }
        return node.intValue();
    }

    private static Double requiredNumber(JsonNode data, String field, String label, Map<String, String> errors) {
        JsonNode node = data.get(field);
        if (node == null || node.isNull()) {
            errors.putIfAbsent(field, label + " is required");
            return null;
        }
        if (!node.isNumber()) {
            errors.putIfAbsent(field, label + " must be a number");
            return null;
        }
        return node.doubleValue();
    }

    private static Boolean requiredBoolean(JsonNode data, String field, String label, Map<String, String> errors) {
        JsonNode node = data.get(field);
        if (node == null || node.isNull()) {
            errors.putIfAbsent(field, label + " is required");
            return null;
        }
        if (!node.isBoolean()) {
            errors.putIfAbsent(field, label + " must be a boolean");
            return null;
        }
        return node.booleanValue();
    }

    private static boolean isInt(JsonNode node) {
        return node.isIntegralNumber() && node.canConvertToInt();
    }

    private VisitDto toDto(Visit visit) {
        Event event = visit.getEvent();
        String eventSlug = event != null ? event.getSlug() : null;
        String eventName = event != null ? event.getName() : null;

        return new VisitDto(
                visit.getId(),
                eventSlug,
                eventName,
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

    /** Типизированные значения 6 полей, участвующих в хеше. */
    private record FingerprintPayload(
            String platform,
            Integer screenWidth,
            Integer screenHeight,
            Double devicePixelRatio,
            Integer hardwareConcurrency,
            Integer deviceMemory) {}
}
