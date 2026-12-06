package com.fingerprint.demo.common.exception;

import java.util.LinkedHashMap;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.validation.ObjectError;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.NoHandlerFoundException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/**
 * Глобальный обработчик ошибок.
 *
 * <p>Формат ответа всегда соответствует API_CONTRACT.md:
 * {@code {"status": "error", "errors": {"<field>": "<message>"}}}.
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Ошибки валидации тела запроса и привязки параметров (400).
     */
    @ExceptionHandler(BindException.class)
    public ResponseEntity<Map<String, Object>> handleBindException(BindException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            errors.putIfAbsent(
                    fieldError.getField(),
                    hasText(fieldError.getDefaultMessage()) ? fieldError.getDefaultMessage() : "Invalid value");
        }
        for (ObjectError objectError : ex.getBindingResult().getGlobalErrors()) {
            errors.putIfAbsent(
                    "detail",
                    hasText(objectError.getDefaultMessage()) ? objectError.getDefaultMessage() : "Invalid request");
        }
        if (errors.isEmpty()) {
            errors.put("detail", "Invalid request");
        }
        return error(HttpStatus.BAD_REQUEST, errors);
    }

    /**
     * Неразбираемое/отсутствующее тело запроса (400).
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleUnreadableMessage(HttpMessageNotReadableException ex) {
        log.warn("Malformed request body: {}", ex.getMessage());
        return error(HttpStatus.BAD_REQUEST, Map.of("detail", "Malformed JSON request"));
    }

    /**
     * Неверный тип параметра пути/запроса (400).
     */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        return error(HttpStatus.BAD_REQUEST, Map.of(ex.getName(), "Invalid value: expected " + expectedTypeName(ex)));
    }

    /**
     * Отсутствующий обязательный query-параметр (400).
     */
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<Map<String, Object>> handleMissingParameter(MissingServletRequestParameterException ex) {
        return error(HttpStatus.BAD_REQUEST, Map.of(ex.getParameterName(), "Parameter is required"));
    }

    /**
     * Ошибки с явным статусом и привязкой к полям (например, занятый slug — 400).
     */
    @ExceptionHandler(ApiException.class)
    public ResponseEntity<Map<String, Object>> handleApiException(ApiException ex) {
        if (ex.getStatus().is5xxServerError()) {
            log.error("Request failed with status {}: {}", ex.getStatus().value(), ex.getMessage(), ex);
        } else {
            log.warn("Request failed with status {}: {}", ex.getStatus().value(), ex.getErrors());
        }
        return error(ex.getStatus(), ex.getErrors());
    }

    /**
     * Неизвестный маршрут или статический ресурс (404).
     */
    @ExceptionHandler({NoHandlerFoundException.class, NoResourceFoundException.class})
    public ResponseEntity<Map<String, Object>> handleNotFound(Exception ex) {
        return error(HttpStatus.NOT_FOUND, Map.of("detail", "Not found"));
    }

    /**
     * Исключения, несущие собственный HTTP-статус (например, 404 "Event not found").
     */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatus(ResponseStatusException ex) {
        HttpStatus status = HttpStatus.resolve(ex.getStatusCode().value());
        if (status == null) {
            status = HttpStatus.INTERNAL_SERVER_ERROR;
        }
        String detail = hasText(ex.getReason()) ? ex.getReason() : "Error";

        if (status.is5xxServerError()) {
            log.error("Request failed with status {}: {}", status.value(), detail, ex);
        } else {
            log.warn("Request failed with status {}: {}", status.value(), detail);
        }
        return error(status, Map.of("detail", detail));
    }

    /**
     * Любая непредвиденная ошибка (500).
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleUnexpectedException(Exception ex) {
        if (ex instanceof ErrorResponse errorResponse) {
            HttpStatus status = HttpStatus.resolve(errorResponse.getStatusCode().value());
            if (status == null) {
                status = HttpStatus.INTERNAL_SERVER_ERROR;
            }
            if (status.is5xxServerError()) {
                log.error("Request failed with status {}", status.value(), ex);
            } else {
                log.warn("Request rejected with status {}: {}", status.value(), ex.getMessage());
            }
            return ResponseEntity.status(status)
                    .headers(errorResponse.getHeaders())
                    .body(Map.of("status", "error", "errors", Map.of("detail", frameworkErrorDetail(status))));
        }
        log.error("Unhandled exception", ex);
        return error(HttpStatus.INTERNAL_SERVER_ERROR, Map.of("detail", "Internal error"));
    }

    private static String frameworkErrorDetail(HttpStatus status) {
        return switch (status) {
            case METHOD_NOT_ALLOWED -> "Method not allowed";
            case UNSUPPORTED_MEDIA_TYPE -> "Unsupported media type";
            case NOT_ACCEPTABLE -> "Not acceptable";
            default -> status.is5xxServerError() ? "Internal error" : "Bad request";
        };
    }

    private static ResponseEntity<Map<String, Object>> error(HttpStatus status, Map<String, String> errors) {
        return ResponseEntity.status(status).body(Map.of("status", "error", "errors", errors));
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private static String expectedTypeName(MethodArgumentTypeMismatchException ex) {
        Class<?> requiredType = ex.getRequiredType();
        return requiredType != null ? requiredType.getSimpleName() : "unknown";
    }
}
