import { useEffect, useState } from "react";
import { collectFingerprintData } from "../lib/fingerprint.ts";
import type { FingerprintData } from "../types/fingerprint.type.ts";

/**
 * Собирает слепок при монтировании компонента.
 * Пока браузерные данные не собраны, возвращает `null`.
 *
 * Повторный вызов эффекта в StrictMode безопасен: сбор только читает браузер.
 */
export function useFingerprint(): FingerprintData | null {
	const [data, setData] = useState<FingerprintData | null>(null);

	useEffect(() => {
		setData(collectFingerprintData());
	}, []);

	return data;
}
