import { Fingerprint, QrCode, Users } from "lucide-react";
import FingerprintReport from "../components/landing/FingerprintReport.tsx";
import FingerprintReportSkeleton from "../components/landing/FingerprintReportSkeleton.tsx";
import SendStatus from "../components/landing/SendStatus.tsx";
import VisitResultCard from "../components/landing/VisitResultCard.tsx";
import { useFingerprint } from "../hooks/useFingerprint.ts";
import { useSendVisit } from "../hooks/useSendVisit.ts";

const capabilities = [
	{
		icon: Fingerprint,
		title: "Цифровой слепок",
		description:
			"Браузер передаёт параметры устройства, сервер считает по ним SHA-256.",
	},
	{
		icon: QrCode,
		title: "Мероприятия и QR",
		description:
			"Каждому мероприятию соответствует ссылка и QR-код для печати.",
	},
	{
		icon: Users,
		title: "Статистика посещений",
		description: "Админ-панель показывает визиты, привязанные к мероприятиям.",
	},
];

export default function LandingPage() {
	const fingerprint = useFingerprint();
	const { status, visitId, fingerprintHash, error, canRetry, retry } =
		useSendVisit(fingerprint);

	return (
		<div className="mx-auto max-w-4xl">
			<div>
				<p className="text-sm font-medium text-blue-600">Приёмная комиссия</p>
				<h1 className="mt-2 text-3xl font-semibold text-gray-900">
					Device Fingerprint
				</h1>
				<p className="mt-3 max-w-2xl text-gray-500">
					Сервис собирает цифровой слепок устройства при заходе на сайт: экран,
					платформа и характеристики. Данные уходят на сервер автоматически, хеш
					считается там же.
				</p>

				<div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{capabilities.map(({ icon: Icon, title, description }) => (
						<article key={title} className="rounded-lg bg-white p-6 shadow-sm">
							<Icon className="h-5 w-5 text-blue-600" aria-hidden="true" />
							<h2 className="mt-3 font-semibold text-gray-900">{title}</h2>
							<p className="mt-1 text-sm text-gray-500">{description}</p>
						</article>
					))}
				</div>
			</div>

			<div className="mt-6 flex flex-col gap-6">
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

				{fingerprint !== null ? (
					<FingerprintReport fingerprint={fingerprint} />
				) : (
					<FingerprintReportSkeleton />
				)}
			</div>
		</div>
	);
}
