import { apiUrl } from "./api.ts";

/**
 * URL картинки QR-кода мероприятия (раздел 3 API_CONTRACT.md).
 * `slug` кодируется как path segment, как требует контракт.
 */
export function getEventQrUrl(slug: string): string {
	return apiUrl(`/events/${encodeURIComponent(slug)}/qr/`);
}
