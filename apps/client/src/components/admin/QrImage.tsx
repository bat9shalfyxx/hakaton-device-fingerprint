import { QrCode } from "lucide-react";
import { useEffect, useState } from "react";
import { getEventQrUrl } from "../../lib/qr.ts";

export type QrStatus = "loading" | "loaded" | "error";

interface QrImageProps {
	slug: string;
	/** Родитель может заблокировать действия, пока QR не загрузился. */
	onStatusChange?: (status: QrStatus) => void;
}

interface LoadResult {
	src: string;
	ok: boolean;
}

/**
 * Статус выводится из пары «какой src загрузили» + «получилось ли».
 * Поэтому смена slug автоматически даёт `loading` — без эффекта-сброса.
 */
function resolveStatus(result: LoadResult | null, src: string): QrStatus {
	if (result === null || result.src !== src) {
		return "loading";
	}

	return result.ok ? "loaded" : "error";
}

/**
 * PNG с QR-кодом отдаёт backend (`GET /api/events/<slug>/qr/`).
 * Клиентских генераторов QR здесь нет и быть не должно.
 */
export default function QrImage({ slug, onStatusChange }: QrImageProps) {
	const [result, setResult] = useState<LoadResult | null>(null);
	const src = getEventQrUrl(slug);
	const status = resolveStatus(result, src);

	useEffect(() => {
		onStatusChange?.(status);
	}, [onStatusChange, status]);

	return (
		<div className="relative flex aspect-square w-full max-w-xs items-center justify-center rounded-lg border border-gray-200 bg-white p-4">
			<img
				src={src}
				alt={`QR-код мероприятия ${slug}`}
				onLoad={() => setResult({ src, ok: true })}
				onError={() => setResult({ src, ok: false })}
				className={`h-full w-full object-contain transition-opacity ${
					status === "loaded" ? "opacity-100" : "opacity-0"
				}`}
			/>

			{status === "loading" && (
				<p className="absolute text-sm text-gray-500">Генерируем QR…</p>
			)}

			{status === "error" && (
				<div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
					<QrCode className="h-6 w-6 text-gray-400" aria-hidden="true" />
					<p className="mt-2 text-sm font-medium text-red-600">QR недоступен</p>
					<p className="mt-1 text-xs text-gray-500">
						Проверьте, что мероприятие существует.
					</p>
				</div>
			)}
		</div>
	);
}
