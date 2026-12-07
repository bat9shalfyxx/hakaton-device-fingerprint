import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, createVisit, getApiErrorMessage } from "../lib/api.ts";
import type {
	FingerprintData,
	VisitPayload,
	VisitResponse,
} from "../types/fingerprint.type.ts";

export type SendVisitStatus = "idle" | "sending" | "success" | "error";

/** Одна автоматическая повторная попытка — только для сетевых ошибок и 5xx. */
const MAX_ATTEMPTS = 2;
const RETRY_DELAY_MS = 600;

interface SendProblem {
	message: string;
	retryable: boolean;
	eventNotFound: boolean;
}

export interface UseSendVisitResult {
	status: SendVisitStatus;
	visitId: number | null;
	fingerprintHash: string | null;
	error: string | null;
	/** Retry доступен только для сети и 5xx. */
	canRetry: boolean;
	/** Мероприятие не существует — терминальная ошибка, повтор не поможет. */
	eventNotFound: boolean;
	retry: () => void;
}

/** 400 и прочие 4xx повторять бессмысленно: данные те же. */
function isRetryable(cause: unknown): boolean {
	if (cause instanceof ApiError) {
		return cause.status === 0 || cause.status >= 500;
	}

	return true;
}

/** 404 или 400 с ошибкой поля `event_slug` — мероприятия нет. */
function isEventNotFound(cause: unknown): boolean {
	if (!(cause instanceof ApiError)) {
		return false;
	}

	if (cause.status === 404) {
		return true;
	}

	return cause.status === 400 && "event_slug" in cause.errors;
}

/** `event_slug` уходит только если он реально есть: иначе это прямой заход. */
function buildPayload(
	fingerprint: FingerprintData,
	eventSlug: string | null,
): VisitPayload {
	const normalized = eventSlug?.trim() ?? "";

	if (normalized.length === 0) {
		return { fingerprint_data: fingerprint };
	}

	return { event_slug: normalized, fingerprint_data: fingerprint };
}

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
}

async function sendWithRetry(payload: VisitPayload): Promise<VisitResponse> {
	let lastError: unknown = null;

	for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
		try {
			return await createVisit(payload);
		} catch (cause) {
			lastError = cause;

			if (attempt >= MAX_ATTEMPTS || !isRetryable(cause)) {
				throw cause;
			}

			await delay(RETRY_DELAY_MS);
		}
	}

	throw lastError;
}

/**
 * Отправляет слепок один раз, как только браузерные данные собраны.
 *
 * `eventSlug` необязателен: с ним визит привязывается к мероприятию,
 * без него — прямой заход.
 *
 * Дедупликация в StrictMode: промис запроса лежит в `useRef`, а refs
 * переживают повторное монтирование эффектов. Второй запуск эффекта
 * подхватывает тот же промис, поэтому второго POST не будет.
 */
export function useSendVisit(
	fingerprint: FingerprintData | null,
	eventSlug: string | null = null,
): UseSendVisitResult {
	const [status, setStatus] = useState<SendVisitStatus>("idle");
	const [response, setResponse] = useState<VisitResponse | null>(null);
	const [problem, setProblem] = useState<SendProblem | null>(null);

	const requestRef = useRef<Promise<VisitResponse> | null>(null);
	const mountedRef = useRef(false);
	const payloadRef = useRef<VisitPayload | null>(null);

	useEffect(() => {
		mountedRef.current = true;

		return () => {
			mountedRef.current = false;
		};
	}, []);

	const send = useCallback((payload: VisitPayload) => {
		setStatus("sending");
		setProblem(null);

		const request = requestRef.current ?? sendWithRetry(payload);
		requestRef.current = request;

		request
			.then((result) => {
				if (!mountedRef.current) {
					return;
				}

				setResponse(result);
				setStatus("success");
			})
			.catch((cause: unknown) => {
				if (!mountedRef.current) {
					return;
				}

				setProblem({
					message: getApiErrorMessage(cause),
					retryable: isRetryable(cause),
					eventNotFound: isEventNotFound(cause),
				});
				setStatus("error");
			});
	}, []);

	useEffect(() => {
		if (fingerprint === null) {
			return;
		}

		const payload = buildPayload(fingerprint, eventSlug);
		payloadRef.current = payload;
		send(payload);
	}, [fingerprint, eventSlug, send]);

	const retry = useCallback(() => {
		const payload = payloadRef.current;

		if (payload === null) {
			return;
		}

		requestRef.current = null;
		setResponse(null);
		send(payload);
	}, [send]);

	return {
		status,
		visitId: response?.visit_id ?? null,
		fingerprintHash: response?.fingerprint_hash ?? null,
		error: problem?.message ?? null,
		canRetry: problem?.retryable ?? false,
		eventNotFound: problem?.eventNotFound ?? false,
		retry,
	};
}
