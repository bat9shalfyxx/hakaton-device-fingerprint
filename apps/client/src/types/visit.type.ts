import type { FingerprintData } from "./fingerprint.type.ts";

/**
 * Сырые данные визита: 10 полей слепка плюс любые неизвестные поля,
 * которые backend сохраняет в `raw_data` (forward-compat, раздел 2).
 */
export type VisitRawData = FingerprintData & Record<string, unknown>;

/**
 * Визит в ответе GET /api/visits/ (раздел 4.1).
 * Для прямого захода `event_slug` и `event_name` равны `null`.
 *
 * Тело и ответ POST /api/visits/ описаны в `fingerprint.type.ts`
 * (`VisitPayload`, `VisitResponse`) — там же, где `FingerprintData`.
 */
export interface VisitDto {
	id: number;
	event_slug: string | null;
	event_name: string | null;
	/** SHA-256 в hex; считается только на backend. */
	fingerprint_hash: string;
	raw_data: VisitRawData;
	/** ISO-8601 UTC. */
	created_at: string;
}
