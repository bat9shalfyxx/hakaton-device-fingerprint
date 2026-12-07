import { Fingerprint, QrCode, Users } from "lucide-react";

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
	return (
		<div className="mx-auto max-w-3xl">
			<p className="text-sm font-medium text-blue-600">Приёмная комиссия</p>
			<h1 className="mt-2 text-3xl font-semibold text-gray-900">
				Device Fingerprint
			</h1>
			<p className="mt-3 text-gray-500">
				Сервис собирает «цифровые слепки» устройств посетителей — при заходе на
				сайт и при сканировании QR-кода мероприятия.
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

			<p className="mt-8 rounded-lg bg-white p-6 text-sm text-gray-500 shadow-sm">
				Сбор слепка и отправка на сервер появятся на следующих этапах.
			</p>
		</div>
	);
}
