import { RefreshCw, Search } from "lucide-react";

/** Значения фильтра «Мероприятие», которых нет среди slug. */
export const ALL_EVENTS = "all";
export const DIRECT_VISITS = "direct";

export interface EventFilterOption {
	slug: string;
	name: string;
}

interface VisitsToolbarProps {
	search: string;
	onSearchChange: (value: string) => void;
	eventFilter: string;
	onEventFilterChange: (value: string) => void;
	eventOptions: EventFilterOption[];
	shownCount: number;
	totalCount: number;
	isRefreshing: boolean;
	onRefresh: () => void;
	/** Список мероприятий не загрузился — фильтр построен по самим визитам. */
	eventsFallback: boolean;
}

/** Панель фильтров и поиска. Вся фильтрация — на клиенте. */
export default function VisitsToolbar({
	search,
	onSearchChange,
	eventFilter,
	onEventFilterChange,
	eventOptions,
	shownCount,
	totalCount,
	isRefreshing,
	onRefresh,
	eventsFallback,
}: VisitsToolbarProps) {
	return (
		<div className="rounded-lg bg-white p-6 shadow-sm">
			<div className="flex flex-col gap-4 lg:flex-row lg:items-end">
				<div className="flex-1">
					<label
						htmlFor="visits-search"
						className="mb-1 block text-sm font-medium text-gray-700"
					>
						Поиск
					</label>
					<div className="relative">
						<Search
							className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400"
							aria-hidden="true"
						/>
						<input
							id="visits-search"
							type="search"
							value={search}
							onChange={(event) => onSearchChange(event.target.value)}
							placeholder="Мероприятие, платформа, хеш…"
							className="w-full rounded-lg border border-gray-300 bg-white py-2 pr-3 pl-9 text-gray-900 transition-colors placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
						/>
					</div>
				</div>

				<div className="lg:w-64">
					<label
						htmlFor="visits-event-filter"
						className="mb-1 block text-sm font-medium text-gray-700"
					>
						Мероприятие
					</label>
					<select
						id="visits-event-filter"
						value={eventFilter}
						onChange={(event) => onEventFilterChange(event.target.value)}
						className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						<option value={ALL_EVENTS}>Все визиты</option>
						<option value={DIRECT_VISITS}>Прямые заходы</option>
						{eventOptions.map((option) => (
							<option key={option.slug} value={option.slug}>
								{option.name}
							</option>
						))}
					</select>
				</div>

				<button
					type="button"
					onClick={onRefresh}
					disabled={isRefreshing}
					className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
				>
					<RefreshCw
						className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
						aria-hidden="true"
					/>
					Обновить
				</button>
			</div>

			<div className="mt-4 flex flex-col gap-1 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
				<p>
					Показано {shownCount} из {totalCount}
				</p>
				{eventsFallback && (
					<p>Список мероприятий недоступен — фильтр собран по визитам.</p>
				)}
			</div>
		</div>
	);
}
