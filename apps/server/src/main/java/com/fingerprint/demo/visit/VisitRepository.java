package com.fingerprint.demo.visit;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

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

    /**
     * Все визиты, привязанные к мероприятию. Нужно при удалении мероприятия:
     * визиты не удаляем, а отвязываем, чтобы сохранить историю посещений.
     */
    List<Visit> findByEventId(Long eventId);
}
