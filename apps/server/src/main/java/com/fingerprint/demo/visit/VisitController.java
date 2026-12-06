package com.fingerprint.demo.visit;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Визиты: создание слепка и список для дашборда админ-панели.
 *
 * <p>Поддерживаются оба варианта пути — со слэшем (как в контракте) и без.
 */
@RestController
@RequestMapping("/api/visits")
public class VisitController {

    private final VisitService visitService;

    public VisitController(VisitService visitService) {
        this.visitService = visitService;
    }

    @GetMapping({"", "/"})
    public List<VisitDto> findAll() {
        return visitService.findAll();
    }

    @PostMapping({"", "/"})
    @ResponseStatus(HttpStatus.CREATED)
    public CreateVisitResponse create(@RequestBody(required = false) CreateVisitRequest request) {
        return visitService.create(request);
    }
}
