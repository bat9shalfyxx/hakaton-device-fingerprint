import type { EventDto } from "../../types/event.type.ts";

interface EventPickerProps {
	events: EventDto[];
	value: string;
	onChange: (slug: string) => void;
}

/** Выбор мероприятия для QR: в списке и название, и slug. */
export default function EventPicker({
	events,
	value,
	onChange,
}: EventPickerProps) {
	return (
		<div className="max-w-md">
			<label
				htmlFor="qr-event"
				className="mb-1 block text-sm font-medium text-gray-700"
			>
				Мероприятие
			</label>
			<select
				id="qr-event"
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none"
			>
				{events.map((event) => (
					<option key={event.slug} value={event.slug}>
						{event.name} — {event.slug}
					</option>
				))}
			</select>
		</div>
	);
}
