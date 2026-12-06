package com.fingerprint.demo.visit;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Список визитов для дашборда админ-панели.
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
}
