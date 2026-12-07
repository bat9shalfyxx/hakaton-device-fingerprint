import {
	CalendarDays,
	Fingerprint,
	ListChecks,
	MousePointerClick,
} from "lucide-react";
import type { VisitDto } from "../../types/visit.type.ts";
import Skeleton from "../ui/Skeleton.tsx";

interface StatsCardsProps {
	visits: VisitDto[];
	isLoading?: boolean;
}

/** Четыре сводные карточки дашборда. Считаются на клиенте по загруженным визитам. */
export default function StatsCards({
	visits,
	isLoading = false,
}: StatsCardsProps) {
	const total = visits.length;
	const uniqueDevices = new Set(visits.map((visit) => visit.fingerprint_hash))
		.size;
	const withEvent = visits.filter((visit) => visit.event_slug !== null).length;
	const direct = total - withEvent;

	const cards = [
		{ label: "Всего визитов", value: total, icon: ListChecks },
		{ label: "Уникальных устройств", value: uniqueDevices, icon: Fingerprint },
		{ label: "С мероприятий", value: withEvent, icon: CalendarDays },
		{ label: "Прямых заходов", value: direct, icon: MousePointerClick },
	];

	return (
		<div
			className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
			aria-busy={isLoading}
		>
			{cards.map(({ label, value, icon: Icon }) => (
				<article key={label} className="rounded-lg bg-white p-6 shadow-sm">
					<div className="flex items-start justify-between gap-4">
						<div className="min-w-0 flex-1">
							<p className="text-sm text-gray-500">{label}</p>
							{isLoading ? (
								<>
									<Skeleton className="mt-2 h-8 w-16" />
									<span className="sr-only">Загрузка…</span>
								</>
							) : (
								<p className="mt-2 text-3xl font-semibold text-gray-900">
									{value}
								</p>
							)}
						</div>
						<span className="rounded-lg bg-blue-50 p-2 text-blue-600">
							<Icon className="h-5 w-5" aria-hidden="true" />
						</span>
					</div>
				</article>
			))}
		</div>
	);
}
