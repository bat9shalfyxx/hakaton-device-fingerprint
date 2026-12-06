package com.fingerprint.demo.event;

/**
 * Тело запроса {@code POST /api/events/} (раздел 4.3 API_CONTRACT.md).
 */
public record CreateEventRequest(String name, String slug) {
}
