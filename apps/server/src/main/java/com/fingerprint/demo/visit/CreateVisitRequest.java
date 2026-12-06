package com.fingerprint.demo.visit;

import com.fasterxml.jackson.annotation.JsonProperty;
import tools.jackson.databind.JsonNode;

/**
 * Тело запроса {@code POST /api/visits/} (раздел 2 API_CONTRACT.md).
 *
 * <p>{@code fingerprint_data} принимается как {@link JsonNode}: так неизвестные поля
 * сохраняются в {@code raw_data} без потерь, а обязательные поля валидируются
 * в {@link VisitService}.
 */
public record CreateVisitRequest(
        @JsonProperty("event_slug") String eventSlug,
        @JsonProperty("fingerprint_data") JsonNode fingerprintData) {}
