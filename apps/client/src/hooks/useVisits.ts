import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage, getVisits } from "../lib/api.ts";
import type { VisitDto } from "../types/visit.type.ts";

export interface UseVisitsResult {
	/** `null` — данных ещё не было; при обновлении старые данные сохраняются. */
	visits: VisitDto[] | null;
	/** `true` и на первой загрузке, и на обновлении по кнопке. */
	isLoading: boolean;
	error: string | null;
	refresh: () => void;
}

/**
 * Загружает визиты для админки (GET /api/visits/).
 * Обновление идёт через тик, чтобы сохранять старый список до прихода нового.
 */
export function useVisits(): UseVisitsResult {
	const [visits, setVisits] = useState<VisitDto[] | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [refreshTick, setRefreshTick] = useState(0);

	// biome-ignore lint/correctness/useExhaustiveDependencies: refreshTick — намеренный триггер повторного запроса, в теле эффекта не читается.
	useEffect(() => {
		let cancelled = false;

		setIsLoading(true);
		setError(null);

		getVisits()
			.then((data) => {
				if (!cancelled) {
					setVisits(data);
				}
			})
			.catch((cause: unknown) => {
				// Ошибка не стирает уже загруженный список.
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

	return { visits, isLoading, error, refresh };
}
