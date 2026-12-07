import { LoaderCircle, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ApiError, createEvent, getApiErrorMessage } from "../../lib/api.ts";
import type { EventDto } from "../../types/event.type.ts";

interface CreateEventModalProps {
	isOpen: boolean;
	onClose: () => void;
	onCreated: (event: EventDto) => void;
}

interface FieldErrors {
	name?: string;
	slug?: string;
}

/** Сообщения бэкенда (раздел 4.3 контракта) — по-русски. */
const fieldMessages: Record<string, string> = {
	"Name is required": "Укажите название",
	"Slug is required": "Укажите ссылку",
	"Slug already exists": "Этот слаг уже занят",
};

function mapApiErrors(cause: unknown): {
	fields: FieldErrors;
	general: string | null;
} {
	if (!(cause instanceof ApiError)) {
		return { fields: {}, general: getApiErrorMessage(cause) };
	}

	const fields: FieldErrors = {};
	let general: string | null = null;

	for (const [field, message] of Object.entries(cause.errors)) {
		if (field === "name" || field === "slug") {
			fields[field] = fieldMessages[message] ?? message;
		} else {
			general = general ?? message;
		}
	}

	return { fields, general };
}

/** Модалка создания мероприятия: название и slug, ошибки 400 — под полями. */
export default function CreateEventModal({
	isOpen,
	onClose,
	onCreated,
}: CreateEventModalProps) {
	const [name, setName] = useState("");
	const [slug, setSlug] = useState("");
	const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
	const [generalError, setGeneralError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const nameInputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (!isOpen) {
			return;
		}

		setName("");
		setSlug("");
		setFieldErrors({});
		setGeneralError(null);
		setIsSubmitting(false);
		nameInputRef.current?.focus();
	}, [isOpen]);

	useEffect(() => {
		if (!isOpen) {
			return;
		}

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				onClose();
			}
		};

		const previousOverflow = document.body.style.overflow;
		document.addEventListener("keydown", handleKeyDown);
		document.body.style.overflow = "hidden";

		return () => {
			document.removeEventListener("keydown", handleKeyDown);
			document.body.style.overflow = previousOverflow;
		};
	}, [isOpen, onClose]);

	if (!isOpen) {
		return null;
	}

	const handleSubmit = async (submitEvent: FormEvent<HTMLFormElement>) => {
		submitEvent.preventDefault();

		const trimmedName = name.trim();
		const trimmedSlug = slug.trim();
		const nextErrors: FieldErrors = {};

		if (trimmedName === "") {
			nextErrors.name = "Укажите название";
		}
		if (trimmedSlug === "") {
			nextErrors.slug = "Укажите ссылку";
		}

		setFieldErrors(nextErrors);
		setGeneralError(null);

		if (nextErrors.name !== undefined || nextErrors.slug !== undefined) {
			return;
		}

		setIsSubmitting(true);

		try {
			const created = await createEvent({
				name: trimmedName,
				slug: trimmedSlug,
			});
			onCreated(created);
			onClose();
		} catch (cause) {
			const mapped = mapApiErrors(cause);
			setFieldErrors(mapped.fields);
			setGeneralError(mapped.general);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			<button
				type="button"
				onClick={onClose}
				aria-label="Закрыть модалку"
				className="absolute inset-0 h-full w-full cursor-default bg-black/50 focus:ring-2 focus:ring-white focus:outline-none"
			/>
			<div
				role="dialog"
				aria-modal="true"
				aria-labelledby="create-event-title"
				className="relative w-full max-w-md rounded-lg bg-white p-6 shadow-sm"
			>
				<div className="flex items-start justify-between gap-4">
					<h2
						id="create-event-title"
						className="text-lg font-semibold text-gray-900"
					>
						Новое мероприятие
					</h2>
					<button
						type="button"
						onClick={onClose}
						aria-label="Закрыть"
						className="rounded-lg p-1 text-gray-500 transition-colors hover:bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						<X className="h-5 w-5" aria-hidden="true" />
					</button>
				</div>

				<form
					className="mt-4 flex flex-col gap-4"
					onSubmit={handleSubmit}
					noValidate
				>
					<div>
						<label
							htmlFor="event-name"
							className="mb-1 block text-sm font-medium text-gray-700"
						>
							Название
						</label>
						<input
							id="event-name"
							ref={nameInputRef}
							value={name}
							onChange={(event) => setName(event.target.value)}
							placeholder="День открытых дверей"
							aria-invalid={fieldErrors.name !== undefined}
							aria-describedby={
								fieldErrors.name !== undefined ? "event-name-error" : undefined
							}
							className={`w-full rounded-lg border bg-white px-3 py-2 text-gray-900 transition-colors placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none ${
								fieldErrors.name !== undefined
									? "border-red-300"
									: "border-gray-300"
							}`}
						/>
						{fieldErrors.name !== undefined && (
							<p id="event-name-error" className="mt-1 text-xs text-red-600">
								{fieldErrors.name}
							</p>
						)}
					</div>

					<div>
						<label
							htmlFor="event-slug"
							className="mb-1 block text-sm font-medium text-gray-700"
						>
							Ссылка (slug)
						</label>
						<input
							id="event-slug"
							value={slug}
							onChange={(event) => setSlug(event.target.value)}
							placeholder="den-otkrytyh-dverej"
							aria-invalid={fieldErrors.slug !== undefined}
							aria-describedby={
								fieldErrors.slug !== undefined ? "event-slug-error" : undefined
							}
							className={`w-full rounded-lg border bg-white px-3 py-2 text-gray-900 transition-colors placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none ${
								fieldErrors.slug !== undefined
									? "border-red-300"
									: "border-gray-300"
							}`}
						/>
						{fieldErrors.slug !== undefined ? (
							<p id="event-slug-error" className="mt-1 text-xs text-red-600">
								{fieldErrors.slug}
							</p>
						) : (
							<p className="mt-1 text-xs text-gray-500">
								Попадёт в ссылку /event/&lt;slug&gt;.
							</p>
						)}
					</div>

					{generalError !== null && (
						<p
							className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
							role="alert"
						>
							{generalError}
						</p>
					)}

					<div className="mt-2 flex flex-col gap-2 sm:flex-row sm:justify-end">
						<button
							type="button"
							onClick={onClose}
							className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
						>
							Отмена
						</button>
						<button
							type="submit"
							disabled={isSubmitting}
							className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
						>
							{isSubmitting && (
								<LoaderCircle
									className="h-4 w-4 animate-spin"
									aria-hidden="true"
								/>
							)}
							{isSubmitting ? "Создаём…" : "Создать"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
