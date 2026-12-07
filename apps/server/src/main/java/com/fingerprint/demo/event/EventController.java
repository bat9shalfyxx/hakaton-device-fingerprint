package com.fingerprint.demo.event;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Мероприятия: список для админки и создание нового мероприятия.
 *
 * <p>Отображения поддерживают и {@code /api/events/}, и {@code /api/events}:
 * контракт фиксирует вариант со слэшем, а Spring 6+ по умолчанию не матчит
 * trailing slash автоматически.
 */
@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;
    private final EventQrService eventQrService;

    public EventController(EventService eventService, EventQrService eventQrService) {
        this.eventService = eventService;
        this.eventQrService = eventQrService;
    }

    @GetMapping({"", "/"})
    public List<EventDto> findAll() {
        return eventService.findAll();
    }

    @PostMapping({"", "/"})
    @ResponseStatus(HttpStatus.CREATED)
    public EventDto create(@RequestBody(required = false) CreateEventRequest request) {
        return eventService.create(request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        eventService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(
            value = {"/{slug}/qr", "/{slug}/qr/"},
            produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> qr(@PathVariable String slug) {
        return ResponseEntity.ok().contentType(MediaType.IMAGE_PNG).body(eventQrService.generatePng(slug));
    }
}
