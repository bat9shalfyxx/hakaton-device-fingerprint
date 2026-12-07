import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage, getEvents } from "../lib/api.ts";
import type { EventDto } from "../types/event.type.ts";

export interface UseEventsResult {
	/** `null` — данных ещё не было; при обновлении старые данные сохраняются. */
	events: EventDto[] | null;
	isLoading: boolean;
	error: string | null;
	refresh: () => void;
}

/**
 * Загружает мероприятия (GET /api/events/).
 * Статус независим от визитов: если мероприятия не пришли,
 * фильтр админки строится по самим визитам.
 */
export function useEvents(): UseEventsResult {
	const [events, setEvents] = useState<EventDto[] | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [refreshTick, setRefreshTick] = useState(0);

	// biome-ignore lint/correctness/useExhaustiveDependencies: refreshTick — намеренный триггер повторного запроса, в теле эффекта не читается.
	useEffect(() => {
		let cancelled = false;

		setIsLoading(true);
		setError(null);

		getEvents()
			.then((data) => {
				if (!cancelled) {
					setEvents(data);
				}
			})
			.catch((cause: unknown) => {
				if (!cancelled) {
					setError(getApiErrorMessage(cause));
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsLoading(false);
				}
			});

		return () => {
			cancelled = true;
		};
	}, [refreshTick]);

	const refresh = useCallback(() => {
		setRefreshTick((tick) => tick + 1);
	}, []);

	return { events, isLoading, error, refresh };
}
