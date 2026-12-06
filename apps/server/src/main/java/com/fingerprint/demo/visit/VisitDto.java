package com.fingerprint.demo.visit;

import com.fasterxml.jackson.annotation.JsonProperty;
import tools.jackson.databind.JsonNode;

import java.time.Instant;

/**
 * Визит в ответе {@code GET /api/visits/} (раздел 4.1 API_CONTRACT.md).
 *
 * <p>Для прямого захода {@code eventSlug} и {@code eventName} равны {@code null}.
 * Публичная ссылка ({@code public_url}) принадлежит мероприятию, поэтому в визите её нет.
 */
public record VisitDto(
        Long id,
        @JsonProperty("event_slug") String eventSlug,
        @JsonProperty("event_name") String eventName,
        @JsonProperty("fingerprint_hash") String fingerprintHash,
        @JsonProperty("raw_data") JsonNode rawData,
        @JsonProperty("created_at") Instant createdAt) {
}
