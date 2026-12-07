import { CircleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import QrSection from "../components/admin/QrSection.tsx";
import StatsCards from "../components/admin/StatsCards.tsx";
import VisitsTable from "../components/admin/VisitsTable.tsx";
import VisitsTableSkeleton from "../components/admin/VisitsTableSkeleton.tsx";
import VisitsToolbar, {
	ALL_EVENTS,
	DIRECT_VISITS,
	type EventFilterOption,
} from "../components/admin/VisitsToolbar.tsx";
import { useEvents } from "../hooks/useEvents.ts";
import { useVisits } from "../hooks/useVisits.ts";
import type { VisitDto } from "../types/visit.type.ts";

const NO_VISITS: VisitDto[] = [];

function matchesEventFilter(visit: VisitDto, filter: string): boolean {
	if (filter === ALL_EVENTS) {
		return true;
	}

	if (filter === DIRECT_VISITS) {
		return visit.event_slug === null;
	}

	return visit.event_slug === filter;
}

export default function AdminPage() {
	const {
		visits,
		isLoading: isVisitsLoading,
		error: visitsError,
		refresh: refreshVisits,
	} = useVisits();
	const {
		events,
		isLoading: isEventsLoading,
		error: eventsError,
		refresh: refreshEvents,
	} = useEvents();

	const [search, setSearch] = useState("");
	const [eventFilter, setEventFilter] = useState<string>(ALL_EVENTS);

	const allVisits = visits ?? NO_VISITS;

	// Если мероприятия не пришли, варианты фильтра собираем из самих визитов.
	const eventOptions = useMemo<EventFilterOption[]>(() => {
		if (events !== null) {
			return events.map((event) => ({ slug: event.slug, name: event.name }));
		}

		const unique = new Map<string, string>();

		for (const visit of allVisits) {
			if (visit.event_slug !== null && !unique.has(visit.event_slug)) {
				unique.set(visit.event_slug, visit.event_name ?? visit.event_slug);
			}
		}

		return Array.from(unique, ([slug, name]) => ({ slug, name }));
	}, [events, allVisits]);

	const filteredVisits = useMemo(() => {
		const query = search.trim().toLowerCase();

		return allVisits.filter((visit) => {
			if (!matchesEventFilter(visit, eventFilter)) {
				return false;
			}

			if (query === "") {
				return true;
			}

			const haystack = [
				visit.event_name,
				visit.event_slug,
				visit.raw_data.platform,
				visit.raw_data.user_agent,
				visit.fingerprint_hash,
			]
				.filter((value): value is string => typeof value === "string")
				.join(" ")
				.toLowerCase();

			return haystack.includes(query);
		});
	}, [allVisits, eventFilter, search]);

	const hasActiveFilters = search.trim() !== "" || eventFilter !== ALL_EVENTS;

	const resetFilters = () => {
		setSearch("");
		setEventFilter(ALL_EVENTS);
	};

	const handleRefresh = () => {
		refreshVisits();
		refreshEvents();
	};

	return (
		<section>
			<div>
				<h1 className="text-2xl font-semibold text-gray-900">Визиты</h1>
				<p className="mt-1 text-gray-500">
					Цифровые слепки посетителей сайта и QR-кодов мероприятий.
				</p>
			</div>

			<div className="mt-6">
				<StatsCards
					visits={allVisits}
					isLoading={visits === null && isVisitsLoading}
				/>
			</div>

			<div className="mt-6">
				<QrSection
					events={events}
					isLoading={isEventsLoading}
					error={eventsError}
					onRefresh={refreshEvents}
				/>
			</div>

			{visitsError !== null && (
				<div className="mt-6 flex flex-col gap-3 rounded-lg bg-red-50 p-4 text-red-600 sm:flex-row sm:items-center sm:justify-between">
					<p className="flex items-center gap-2 text-sm">
						<CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
						Не удалось загрузить визиты: {visitsError}
					</p>
					<button
						type="button"
						onClick={handleRefresh}
						className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 focus:ring-2 focus:ring-red-500 focus:outline-none"
					>
						Повторить
					</button>
				</div>
			)}

			<div className="mt-6">
				<VisitsToolbar
					search={search}
					onSearchChange={setSearch}
					eventFilter={eventFilter}
					onEventFilterChange={setEventFilter}
					eventOptions={eventOptions}
					shownCount={filteredVisits.length}
					totalCount={allVisits.length}
					isRefreshing={isVisitsLoading}
					onRefresh={handleRefresh}
					eventsFallback={events === null && eventsError !== null}
				/>
			</div>

			<div className="mt-6">
				{visits === null && isVisitsLoading && <VisitsTableSkeleton />}

				{visits === null && !isVisitsLoading && (
					<p className="rounded-lg bg-white p-10 text-center text-gray-500 shadow-sm">
						Визиты не загружены. Нажмите «Обновить», чтобы попробовать снова.
					</p>
				)}

				{visits !== null && (
					<VisitsTable
						visits={filteredVisits}
						hasActiveFilters={hasActiveFilters}
						onResetFilters={resetFilters}
					/>
				)}
			</div>
		</section>
	);
}
