package com.fingerprint.demo.common.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Исключение с HTTP-статусом и набором ошибок по полям.
 *
 * <p>Позволяет вернуть ошибку в формате {@code {"status": "error", "errors": {...}}},
 * как требует API_CONTRACT.md, не теряя привязку сообщения к конкретному полю.
 */
@Getter
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final Map<String, String> errors;

    public ApiException(HttpStatus status, Map<String, String> errors) {
        super(errors.toString());
        this.status = status;
        this.errors = Collections.unmodifiableMap(new LinkedHashMap<>(errors));
    }
}
