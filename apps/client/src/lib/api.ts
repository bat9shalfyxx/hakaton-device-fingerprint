import type { ApiErrorBody, ApiErrors } from "../types/api.type.ts";
import type { CreateEventRequest, EventDto } from "../types/event.type.ts";
import type { VisitPayload, VisitResponse } from "../types/fingerprint.type.ts";
import type { VisitDto } from "../types/visit.type.ts";

const API_BASE = "/api";

/** Полный путь к эндпоинту API — в том числе для `src` картинки QR. */
export function apiUrl(path: string): string {
	return `${API_BASE}${path}`;
}

/** Человекочитаемое сообщение из ошибки любого происхождения. */
export function getApiErrorMessage(cause: unknown): string {
	if (cause instanceof ApiError) {
		return cause.message;
	}

	if (cause instanceof Error) {
		return cause.message;
	}

	return "Неизвестная ошибка";
}

/**
 * Ошибка обращения к API: HTTP-статус и разобранные `errors` из контракта.
 * `status = 0` означает, что запрос не дошёл до сервера.
 */
export class ApiError extends Error {
	readonly status: number;
	readonly errors: ApiErrorBody["errors"];

	constructor(status: number, errors: ApiErrors) {
		super(Object.values(errors)[0] ?? "Не удалось выполнить запрос");
		this.name = "ApiError";
		this.status = status;
		this.errors = errors;
	}
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
	return isRecord(value) && value.status === "error" && isRecord(value.errors);
}

function toApiError(status: number, body: unknown): ApiError {
	if (isApiErrorBody(body)) {
		const errors: ApiErrors = {};

		for (const [field, message] of Object.entries(body.errors)) {
			errors[field] = String(message);
		}

		return new ApiError(status, errors);
	}

	return new ApiError(status, { detail: `HTTP ${status}` });
}

/**
 * Один запрос к API с общим разбором ошибок.
 * Ответ приводится к `T` без валидации схемы: форма JSON зафиксирована
 * в API_CONTRACT.md, проверка полей — задача следующих этапов.
 */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
	const headers = new Headers(init?.headers);
	headers.set("Accept", "application/json");

	let response: Response;
	try {
		response = await fetch(apiUrl(path), { ...init, headers });
	} catch {
		throw new ApiError(0, { detail: "Сервер недоступен" });
	}

	const body: unknown = await response.json().catch(() => null);

	if (!response.ok) {
		throw toApiError(response.status, body);
	}

	return body as T;
}

function postJson<T>(path: string, payload: unknown): Promise<T> {
	return request<T>(path, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	});
}

/** GET /api/events/ — список мероприятий (раздел 4.2). */
export function getEvents(): Promise<EventDto[]> {
	return request<EventDto[]>("/events/");
}

/** POST /api/events/ — создание мероприятия (раздел 4.3). */
export function createEvent(payload: CreateEventRequest): Promise<EventDto> {
	return postJson<EventDto>("/events/", payload);
}

/**
 * DELETE /api/events/{id} — удаление мероприятия (раздел 4.4).
 * Визиты не удаляются: backend отвязывает их, они становятся прямыми заходами.
 */
export function deleteEvent(id: number): Promise<void> {
	return request<void>(`/events/${id}`, { method: "DELETE" });
}

/** GET /api/visits/ — список визитов для админки (раздел 4.1). */
export function getVisits(): Promise<VisitDto[]> {
	return request<VisitDto[]>("/visits/");
}

/** POST /api/visits/ — отправка сырых данных слепка (раздел 2). */
export function createVisit(payload: VisitPayload): Promise<VisitResponse> {
	return postJson<VisitResponse>("/visits/", payload);
}
