import { CircleAlert, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { deleteEvent, getApiErrorMessage } from "../../lib/api.ts";
import type { EventDto } from "../../types/event.type.ts";
import CreateEventModal from "./CreateEventModal.tsx";
import EventPicker from "./EventPicker.tsx";
import QrActions from "./QrActions.tsx";
import QrImage, { type QrStatus } from "./QrImage.tsx";

interface QrSectionProps {
	events: EventDto[] | null;
	isLoading: boolean;
	error: string | null;
	/** Перезапросить мероприятия после создания/удаления. */
	onRefresh: () => void;
}

/**
 * Блок QR: выбор мероприятия, серверный PNG, создание и удаление мероприятий.
 * Выбранное мероприятие — локальное состояние, по умолчанию первый slug.
 */
export default function QrSection({
	events,
	isLoading,
	error,
	onRefresh,
}: QrSectionProps) {
	const [selectedEventSlug, setSelectedEventSlug] = useState<string | null>(
		null,
	);
	const [qrStatus, setQrStatus] = useState<QrStatus>("loading");
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [actionError, setActionError] = useState<string | null>(null);

	const eventsList = events ?? [];
	const selectedEvent =
		eventsList.find((event) => event.slug === selectedEventSlug) ??
		eventsList[0] ??
		null;

	const handleSlugChange = (slug: string) => {
		setSelectedEventSlug(slug);
		setQrStatus("loading");
	};

	const handleCreated = (created: EventDto) => {
		setActionError(null);
		setSelectedEventSlug(created.slug);
		setQrStatus("loading");
		onRefresh();
	};

	const handleDelete = async () => {
		if (selectedEvent === null) {
			return;
		}

		const confirmed = window.confirm(
			`Удалить мероприятие «${selectedEvent.name}»? Визиты останутся, но станут прямыми заходами.`,
		);

		if (!confirmed) {
			return;
		}

		setIsDeleting(true);
		setActionError(null);

		try {
			await deleteEvent(selectedEvent.id);
			// Сброс выбора: после refresh подставится первое из оставшихся.
			setSelectedEventSlug(null);
			onRefresh();
		} catch (cause) {
			setActionError(getApiErrorMessage(cause));
		} finally {
			setIsDeleting(false);
		}
	};

	return (
		<section className="rounded-lg bg-white p-6 shadow-sm">
			<div>
				<h2 className="text-lg font-semibold text-gray-900">
					QR-код мероприятия
				</h2>
				<p className="mt-1 text-sm text-gray-500">
					Картинку генерирует сервер. Здесь можно выбрать, создать или удалить
					мероприятие.
				</p>
			</div>

			<div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-end">
				{selectedEvent !== null && (
					<EventPicker
						events={eventsList}
						value={selectedEvent.slug}
						onChange={handleSlugChange}
					/>
				)}

				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={() => setIsModalOpen(true)}
						className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						<Plus className="h-4 w-4" aria-hidden="true" />
						Добавить
					</button>

					{selectedEvent !== null && (
						<button
							type="button"
							onClick={handleDelete}
							disabled={isDeleting}
							aria-label={`Удалить мероприятие «${selectedEvent.name}»`}
							title="Удалить мероприятие"
							className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-red-600 transition-colors hover:bg-red-50 focus:ring-2 focus:ring-red-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
						>
							{isDeleting ? (
								<LoaderCircle
									className="h-4 w-4 animate-spin"
									aria-hidden="true"
								/>
							) : (
								<Trash2 className="h-4 w-4" aria-hidden="true" />
							)}
						</button>
					)}
				</div>
			</div>

			{actionError !== null && (
				<p
					className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600"
					role="alert"
				>
					<CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
					{actionError}
				</p>
			)}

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
						onClick={onRefresh}
						className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 focus:ring-2 focus:ring-red-500 focus:outline-none"
					>
						Повторить
					</button>
				</div>
			)}

			{events !== null && eventsList.length === 0 && (
				<p className="mt-6 rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
					Мероприятий пока нет. Создайте первое — QR появится здесь.
				</p>
			)}

			{selectedEvent !== null && (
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
			)}

			<CreateEventModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				onCreated={handleCreated}
			/>
		</section>
	);
}
