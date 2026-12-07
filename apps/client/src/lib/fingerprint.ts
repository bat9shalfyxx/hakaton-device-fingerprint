import type { FingerprintData } from "../types/fingerprint.type.ts";

/**
 * Необязательные поля `navigator`, которых нет в lib.dom.
 * `deviceMemory` поддерживают Chrome/Edge, но не Safari и не Firefox.
 */
interface NavigatorExtras extends Navigator {
	readonly deviceMemory?: number;
}

/**
 * Отсутствующее значение превращаем в `null`.
 * `undefined` не переживает `JSON.stringify`: ключ просто исчезнет,
 * и backend не сможет посчитать хеш по контракту.
 */
function toNullableNumber(value: number | undefined): number | null {
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/**
 * Собирает сырые данные слепка — ровно 10 полей из раздела 2 API_CONTRACT.md.
 *
 * Хеш здесь НЕ считается: SHA-256 по 6 полям делает backend.
 * `hardware_concurrency` и `device_memory` возвращаются как `null`,
 * если браузер их не отдаёт.
 */
export function collectFingerprintData(): FingerprintData {
	const nav = navigator as NavigatorExtras;

	return {
		user_agent: nav.userAgent,
		screen_width: window.screen.width,
		screen_height: window.screen.height,
		device_pixel_ratio: window.devicePixelRatio,
		hardware_concurrency: toNullableNumber(nav.hardwareConcurrency),
		device_memory: toNullableNumber(nav.deviceMemory),
		platform: nav.platform,
		language: nav.language,
		timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
		touch_support: nav.maxTouchPoints > 0,
	};
}
