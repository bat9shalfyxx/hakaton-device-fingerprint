import type { FingerprintData } from "../../types/fingerprint.type.ts";

interface FingerprintReportProps {
	fingerprint: FingerprintData;
}

interface ReportItem {
	label: string;
	value: string;
	wide?: boolean;
}

function displayValue(value: string | number | boolean | null): string {
	if (value === null) {
		return "недоступно";
	}

	if (typeof value === "boolean") {
		return value ? "да" : "нет";
	}

	return String(value);
}

/** Показывает ровно те 10 полей, которые браузер отдаёт без разрешений. */
export default function FingerprintReport({
	fingerprint,
}: FingerprintReportProps) {
	const items: ReportItem[] = [
		{ label: "User-Agent", value: fingerprint.user_agent, wide: true },
		{ label: "Платформа", value: displayValue(fingerprint.platform) },
		{ label: "Язык", value: displayValue(fingerprint.language) },
		{ label: "Часовой пояс", value: displayValue(fingerprint.timezone) },
		{
			label: "Экран",
			value: `${fingerprint.screen_width}×${fingerprint.screen_height}`,
		},
		{
			label: "Плотность пикселей",
			value: displayValue(fingerprint.device_pixel_ratio),
		},
		{
			label: "Ядра CPU",
			value: displayValue(fingerprint.hardware_concurrency),
		},
		{ label: "Память, ГБ", value: displayValue(fingerprint.device_memory) },
		{ label: "Сенсорный ввод", value: displayValue(fingerprint.touch_support) },
	];

	return (
		<section className="rounded-lg bg-white p-6 shadow-sm">
			<h2 className="text-lg font-semibold text-gray-900">
				Что мы видим о вас
			</h2>
			<p className="mt-1 text-sm text-gray-500">
				10 полей, которые браузер отдаёт без запроса разрешений.
			</p>

			<dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{items.map(({ label, value, wide }) => (
					<div
						key={label}
						className={wide ? "sm:col-span-2 lg:col-span-3" : undefined}
					>
						<dt className="text-xs text-gray-500">{label}</dt>
						<dd className="mt-1 break-all text-sm text-gray-900">{value}</dd>
					</div>
				))}
			</dl>

			<p className="mt-6 text-xs text-gray-500">
				Хеш из этих данных считает сервер — на клиенте SHA-256 не вычисляется.
			</p>
		</section>
	);
}
