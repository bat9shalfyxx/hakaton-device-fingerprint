import { Download, ExternalLink } from "lucide-react";
import type { MouseEvent } from "react";
import { getEventQrUrl } from "../../lib/qr.ts";

interface QrActionsProps {
	slug: string;
	/** Готовая ссылка с backend — на клиенте не собирается. */
	publicUrl: string;
	isDisabled: boolean;
}

/** Действия с QR: скачать PNG или открыть его в новой вкладке. */
export default function QrActions({
	slug,
	publicUrl,
	isDisabled,
}: QrActionsProps) {
	const qrUrl = getEventQrUrl(slug);
	const disabledClass = isDisabled ? "pointer-events-none opacity-50" : "";

	// pointer-events не спасает от активации с клавиатуры — гасим переход вручную.
	const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
		if (isDisabled) {
			event.preventDefault();
		}
	};

	return (
		<div>
			<div className="flex flex-col gap-2 sm:flex-row">
				<a
					href={qrUrl}
					download={`${slug}-qr.png`}
					aria-disabled={isDisabled}
					onClick={handleClick}
					className={`flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:outline-none ${disabledClass}`}
				>
					<Download className="h-4 w-4" aria-hidden="true" />
					Скачать PNG
				</a>

				<a
					href={qrUrl}
					target="_blank"
					rel="noopener noreferrer"
					aria-disabled={isDisabled}
					onClick={handleClick}
					className={`flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none ${disabledClass}`}
				>
					<ExternalLink className="h-4 w-4" aria-hidden="true" />
					Открыть в новой вкладке
				</a>
			</div>

			<div className="mt-4">
				<p className="text-xs text-gray-500">Публичная ссылка мероприятия</p>
				<a
					href={publicUrl}
					target="_blank"
					rel="noopener noreferrer"
					className="mt-1 inline-block rounded-lg break-all text-sm text-blue-600 transition-colors hover:underline focus:ring-2 focus:ring-blue-500 focus:outline-none"
				>
					{publicUrl}
				</a>
				<p className="mt-2 text-xs text-gray-500">
					Ссылка приходит из поля `public_url` мероприятия.
				</p>
			</div>
		</div>
	);
}
