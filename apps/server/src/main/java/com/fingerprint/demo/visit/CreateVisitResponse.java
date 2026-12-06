package com.fingerprint.demo.visit;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Ответ 201 {@code POST /api/visits/} (раздел 2 API_CONTRACT.md).
 */
public record CreateVisitResponse(
        String status,
        @JsonProperty("visit_id") Long visitId,
        @JsonProperty("fingerprint_hash") String fingerprintHash) {

    public static CreateVisitResponse ok(Long visitId, String fingerprintHash) {
        return new CreateVisitResponse("ok", visitId, fingerprintHash);
    }
}
