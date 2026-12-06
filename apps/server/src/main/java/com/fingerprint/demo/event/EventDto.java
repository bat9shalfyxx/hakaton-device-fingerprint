package com.fingerprint.demo.event;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.Instant;

/**
 * Мероприятие в ответах {@code GET /api/events/} и {@code POST /api/events/}.
 *
 * <p>Поле {@code public_url} — ссылка, которую несёт QR-код мероприятия:
 * {@code <app.public-base-url>/event/<slug>?source=qr}.
 */
public record EventDto(
        Long id,
        String name,
        String slug,
        @JsonProperty("created_at") Instant createdAt,
        @JsonProperty("public_url") String publicUrl) {
}
