import { CircleAlert, QrCode } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import SendStatus from "../components/landing/SendStatus.tsx";
import VisitResultCard from "../components/landing/VisitResultCard.tsx";
import { useFingerprint } from "../hooks/useFingerprint.ts";
import { useSendVisit } from "../hooks/useSendVisit.ts";

export default function EventPage() {
	const { slug } = useParams<{ slug: string }>();
	const [searchParams] = useSearchParams();

	// source=qr — только для интерфейса, в тело POST-запроса не попадает.
	const isQrSource = searchParams.get("source") === "qr";

	const normalizedSlug = slug?.trim() ?? "";
	const hasSlug = normalizedSlug.length > 0;

	const fingerprint = useFingerprint();
	// Без slug не отправляем ничего: отправлять «визит в никуда» бессмысленно.
	const {
		status,
		visitId,
		fingerprintHash,
		error,
		canRetry,
		eventNotFound,
		retry,
	} = useSendVisit(hasSlug ? fingerprint : null, normalizedSlug);

	const isNotFound = !hasSlug || eventNotFound;

	return (
		<section className="mx-auto max-w-2xl">
			{isQrSource && (
				<p className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600">
					<QrCode className="h-4 w-4" aria-hidden="true" />
					Переход по QR-коду
				</p>
			)}

			<h1 className="mt-3 text-2xl font-semibold text-gray-900">Мероприятие</h1>
			<p className="mt-1 break-all text-gray-500">
				{hasSlug ? normalizedSlug : "slug не указан"}
			</p>

			<div className="mt-6">
				{isNotFound ? (
					<div className="rounded-lg bg-white p-6 shadow-sm">
						<div className="flex items-center gap-2 text-red-600">
							<CircleAlert className="h-5 w-5" aria-hidden="true" />
							<p className="font-medium">Мероприятие не найдено</p>
						</div>
						<p className="mt-2 text-sm text-gray-500">
							Ссылка устарела или содержит ошибку. Проверьте адрес или
							отсканируйте QR-код заново.
						</p>
						<Link
							to="/"
							className="mt-6 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
						>
							На главную
						</Link>
					</div>
				) : (
					<div className="flex flex-col gap-6">
						<SendStatus
							status={status}
							error={error}
							canRetry={canRetry}
							onRetry={retry}
						/>

						{status === "success" &&
							visitId !== null &&
							fingerprintHash !== null && (
								<VisitResultCard
									visitId={visitId}
									fingerprintHash={fingerprintHash}
								/>
							)}

						<p className="text-xs text-gray-500">
							Визит будет привязан к мероприятию «{normalizedSlug}». Хеш слепка
							считает сервер.
						</p>
					</div>
				)}
			</div>
		</section>
	);
}
