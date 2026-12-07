import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import type { SendVisitStatus } from "../../hooks/useSendVisit.ts";

interface SendStatusProps {
	status: SendVisitStatus;
	error: string | null;
	canRetry: boolean;
	onRetry: () => void;
}

/**
 * Индикатор отправки. Обёртка с `aria-live="polite"` нужна, чтобы скринридер
 * объявлял смену состояния: «отправляем» → «отправлен» / ошибка.
 */
export default function SendStatus({
	status,
	error,
	canRetry,
	onRetry,
}: SendStatusProps) {
	return (
		<div aria-live="polite" aria-atomic="true">
			{status === "idle" && (
				<p className="text-sm text-gray-500">Готовим данные устройства…</p>
			)}

			{status === "sending" && (
				<p className="flex items-center gap-2 text-sm text-gray-500">
					<LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
					Отправляем слепок на сервер…
				</p>
			)}

			{status === "success" && (
				<p className="flex items-center gap-2 text-sm text-blue-600">
					<CircleCheck className="h-4 w-4" aria-hidden="true" />
					Слепок отправлен.
				</p>
			)}

			{status === "error" && (
				<div
					className="flex flex-col gap-3 rounded-lg bg-red-50 p-4 text-red-600 sm:flex-row sm:items-center sm:justify-between"
					role="alert"
				>
					<p className="flex items-center gap-2 text-sm">
						<CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
						{error ?? "Не удалось отправить слепок."}
					</p>

					{canRetry ? (
						<button
							type="button"
							onClick={onRetry}
							className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 focus:ring-2 focus:ring-red-500 focus:outline-none"
						>
							Повторить
						</button>
					) : (
						<p className="text-xs">
							Повтор не поможет: сервер отклонил данные — проверьте их на
							сервере.
						</p>
					)}
				</div>
			)}
		</div>
	);
}
