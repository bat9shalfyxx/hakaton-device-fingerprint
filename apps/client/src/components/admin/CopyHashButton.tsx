import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type CopyStatus = "idle" | "copied" | "failed";

interface CopyHashButtonProps {
	hash: string;
}

const FEEDBACK_MS = 2000;

/**
 * Копирует полный хеш в буфер обмена и на 2 секунды показывает фидбек.
 * Буфер может быть недоступен (не HTTPS, отказ в разрешении) — тогда честно
 * сообщаем, что скопировать не удалось.
 */
export default function CopyHashButton({ hash }: CopyHashButtonProps) {
	const [status, setStatus] = useState<CopyStatus>("idle");
	const timerRef = useRef<number | null>(null);

	useEffect(() => {
		return () => {
			if (timerRef.current !== null) {
				window.clearTimeout(timerRef.current);
			}
		};
	}, []);

	const handleCopy = async () => {
		let nextStatus: CopyStatus = "copied";

		try {
			await navigator.clipboard.writeText(hash);
		} catch {
			nextStatus = "failed";
		}

		setStatus(nextStatus);

		if (timerRef.current !== null) {
			window.clearTimeout(timerRef.current);
		}

		timerRef.current = window.setTimeout(() => {
			setStatus("idle");
		}, FEEDBACK_MS);
	};

	const label =
		status === "copied"
			? "Скопировано!"
			: status === "failed"
				? "Не удалось"
				: "Копировать";

	return (
		<button
			type="button"
			onClick={handleCopy}
			title="Скопировать полный хеш"
			className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-gray-600 transition-colors hover:bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
		>
			{status === "copied" ? (
				<Check className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
			) : (
				<Copy className="h-3.5 w-3.5" aria-hidden="true" />
			)}
			<span aria-live="polite">{label}</span>
		</button>
	);
}
