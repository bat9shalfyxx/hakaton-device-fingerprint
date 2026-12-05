package com.fingerprint.demo.visit;

import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Репозиторий визитов.
 */
public interface VisitRepository extends JpaRepository<Visit, Long> {
}
