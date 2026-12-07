import { formatDateTime } from "../../lib/format.ts";
import type { VisitDto } from "../../types/visit.type.ts";

interface VisitDetailsProps {
	visit: VisitDto;
}

function displayValue(value: string | number | boolean | null): string {
	if (value === null) {
		return "—";
	}

	if (typeof value === "boolean") {
		return value ? "да" : "нет";
	}

	return String(value);
}

/**
 * Развёрнутые детали визита: все 10 полей слепка, полный хеш и время.
 * Хеш показан как есть — он посчитан на backend.
 */
export default function VisitDetails({ visit }: VisitDetailsProps) {
	const { raw_data: rawData } = visit;
	const screen =
		rawData.screen_width !== null && rawData.screen_height !== null
			? `${rawData.screen_width}×${rawData.screen_height}`
			: "—";

	const items = [
		{ label: "Платформа", value: displayValue(rawData.platform) },
		{ label: "Язык", value: displayValue(rawData.language) },
		{ label: "Часовой пояс", value: displayValue(rawData.timezone) },
		{ label: "Экран", value: screen },
		{
			label: "Плотность пикселей",
			value: displayValue(rawData.device_pixel_ratio),
		},
		{ label: "Ядра CPU", value: displayValue(rawData.hardware_concurrency) },
		{ label: "Память, ГБ", value: displayValue(rawData.device_memory) },
		{ label: "Сенсорный ввод", value: displayValue(rawData.touch_support) },
	];

	return (
		<div>
			<dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<div className="sm:col-span-2 lg:col-span-3">
					<dt className="text-xs text-gray-500">Пользовательский агент</dt>
					<dd className="mt-1 break-all text-sm text-gray-900">
						{displayValue(rawData.user_agent)}
					</dd>
				</div>

				{items.map(({ label, value }) => (
					<div key={label}>
						<dt className="text-xs text-gray-500">{label}</dt>
						<dd className="mt-1 text-sm text-gray-900">{value}</dd>
					</div>
				))}
			</dl>

			<div className="mt-4 border-t border-gray-200 pt-4">
				<p className="text-xs text-gray-500">
					SHA-256 — считается на сервере по 6 полям
				</p>
				<p className="mt-1 break-all font-mono text-xs text-gray-700">
					{visit.fingerprint_hash}
				</p>
				<p className="mt-2 text-xs text-gray-500">
					Создан: {formatDateTime(visit.created_at)}
				</p>
			</div>
		</div>
	);
}
