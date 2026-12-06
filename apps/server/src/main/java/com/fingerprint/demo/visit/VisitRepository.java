package com.fingerprint.demo.visit;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Репозиторий визитов.
 */
public interface VisitRepository extends JpaRepository<Visit, Long> {

    /**
     * Все визиты, новые сверху. {@link EntityGraph} подгружает мероприятие сразу,
     * чтобы при маппинге не было N+1 и LazyInitializationException.
     */
    @EntityGraph(attributePaths = "event")
    List<Visit> findAllByOrderByCreatedAtDesc();
}
