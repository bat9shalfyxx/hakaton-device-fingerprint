import { CircleAlert } from "lucide-react";
import { useState } from "react";
import type { EventDto } from "../../types/event.type.ts";
import EventPicker from "./EventPicker.tsx";
import QrActions from "./QrActions.tsx";
import QrImage, { type QrStatus } from "./QrImage.tsx";

interface QrSectionProps {
	events: EventDto[] | null;
	isLoading: boolean;
	error: string | null;
	onRetry: () => void;
}

/**
 * Блок генерации QR: выбор мероприятия, серверный PNG и действия с ним.
 * Выбранное мероприятие — локальное состояние, по умолчанию первый slug.
 */
export default function QrSection({
	events,
	isLoading,
	error,
	onRetry,
}: QrSectionProps) {
	const [selectedEventSlug, setSelectedEventSlug] = useState<string | null>(
		null,
	);
	const [qrStatus, setQrStatus] = useState<QrStatus>("loading");

	const eventsList = events ?? [];
	const selectedEvent =
		eventsList.find((event) => event.slug === selectedEventSlug) ??
		eventsList[0] ??
		null;

	const handleSlugChange = (slug: string) => {
		setSelectedEventSlug(slug);
		setQrStatus("loading");
	};

	return (
		<section className="rounded-lg bg-white p-6 shadow-sm">
			<div>
				<h2 className="text-lg font-semibold text-gray-900">
					QR-код мероприятия
				</h2>
				<p className="mt-1 text-sm text-gray-500">
					Картинку генерирует сервер. Здесь только выбор мероприятия и действия
					с PNG.
				</p>
			</div>

			{events === null && isLoading && (
				<p className="mt-6 rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
					Загружаем мероприятия…
				</p>
			)}

			{events === null && !isLoading && error !== null && (
				<div className="mt-6 flex flex-col gap-3 rounded-lg bg-red-50 p-4 text-red-600 sm:flex-row sm:items-center sm:justify-between">
					<p className="flex items-center gap-2 text-sm">
						<CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
						Не удалось загрузить мероприятия: {error}
					</p>
					<button
						type="button"
						onClick={onRetry}
						className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 focus:ring-2 focus:ring-red-500 focus:outline-none"
					>
						Повторить
					</button>
				</div>
			)}

			{events !== null && eventsList.length === 0 && (
				<p className="mt-6 rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
					Мероприятий пока нет. Создайте мероприятие через API — QR появится
					здесь.
				</p>
			)}

			{selectedEvent !== null && (
				<div className="mt-6">
					<EventPicker
						events={eventsList}
						value={selectedEvent.slug}
						onChange={handleSlugChange}
					/>

					<div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
						<QrImage slug={selectedEvent.slug} onStatusChange={setQrStatus} />

						<div className="flex-1">
							<QrActions
								slug={selectedEvent.slug}
								publicUrl={selectedEvent.public_url}
								isDisabled={qrStatus !== "loaded"}
							/>
						</div>
					</div>
				</div>
			)}
		</section>
	);
}
