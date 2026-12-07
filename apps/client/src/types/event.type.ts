/**
 * DTO мероприятия — разделы 4.2 и 4.3 API_CONTRACT.md.
 * `public_url` формируется на backend из `app.public-base-url`.
 */
export interface EventDto {
	id: number;
	name: string;
	slug: string;
	/** ISO-8601 UTC. */
	created_at: string;
	public_url: string;
}

/** Тело запроса POST /api/events/ (раздел 4.3). */
export interface CreateEventRequest {
	name: string;
	slug: string;
}
