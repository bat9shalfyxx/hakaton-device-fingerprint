import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, createVisit, getApiErrorMessage } from "../lib/api.ts";
import type {
	FingerprintData,
	VisitResponse,
} from "../types/fingerprint.type.ts";

export type SendVisitStatus = "idle" | "sending" | "success" | "error";

/** Одна автоматическая повторная попытка — только для сетевых ошибок и 5xx. */
const MAX_ATTEMPTS = 2;
const RETRY_DELAY_MS = 600;

interface SendProblem {
	message: string;
	retryable: boolean;
}

export interface UseSendVisitResult {
	status: SendVisitStatus;
	visitId: number | null;
	fingerprintHash: string | null;
	error: string | null;
	canRetry: boolean;
	retry: () => void;
}

/** 400 и прочие 4xx повторять бессмысленно: данные те же. */
function isRetryable(cause: unknown): boolean {
	if (cause instanceof ApiError) {
		return cause.status === 0 || cause.status >= 500;
	}

	return true;
}

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
}

async function sendWithRetry(
	fingerprint: FingerprintData,
): Promise<VisitResponse> {
	let lastError: unknown = null;

	for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
		try {
			// event_slug не передаём: Landing — это прямой заход.
			return await createVisit({ fingerprint_data: fingerprint });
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
 * Дедупликация в StrictMode: промис запроса лежит в `useRef`, а refs
 * переживают повторное монтирование эффектов. Второй запуск эффекта
 * подхватывает тот же промис, поэтому второго POST не будет.
 */
export function useSendVisit(
	fingerprint: FingerprintData | null,
): UseSendVisitResult {
	const [status, setStatus] = useState<SendVisitStatus>("idle");
	const [response, setResponse] = useState<VisitResponse | null>(null);
	const [problem, setProblem] = useState<SendProblem | null>(null);

	const requestRef = useRef<Promise<VisitResponse> | null>(null);
	const mountedRef = useRef(false);
	const fingerprintRef = useRef<FingerprintData | null>(null);

	useEffect(() => {
		mountedRef.current = true;

		return () => {
			mountedRef.current = false;
		};
	}, []);

	const send = useCallback((payload: FingerprintData) => {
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
				});
				setStatus("error");
			});
	}, []);

	useEffect(() => {
		fingerprintRef.current = fingerprint;

		if (fingerprint !== null) {
			send(fingerprint);
		}
	}, [fingerprint, send]);

	const retry = useCallback(() => {
		const payload = fingerprintRef.current;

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
		retry,
	};
}
