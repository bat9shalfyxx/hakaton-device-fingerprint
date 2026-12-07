import { ChevronDown, Inbox } from "lucide-react";
import { Fragment, useState } from "react";
import { formatDateTime, formatHash } from "../../lib/format.ts";
import type { VisitDto } from "../../types/visit.type.ts";
import CopyHashButton from "./CopyHashButton.tsx";
import VisitDetails from "./VisitDetails.tsx";
import VisitRow from "./VisitRow.tsx";

interface VisitsTableProps {
	visits: VisitDto[];
	/** Есть активные поиск/фильтр — пустота объясняется иначе. */
	hasActiveFilters?: boolean;
	onResetFilters?: () => void;
}

/**
 * Таблица визитов: desktop — таблица с `overflow-x-auto`,
 * mobile — карточки, чтобы строки не ломали вёрстку.
 */
export default function VisitsTable({
	visits,
	hasActiveFilters = false,
	onResetFilters,
}: VisitsTableProps) {
	const [expandedId, setExpandedId] = useState<number | null>(null);

	if (visits.length === 0) {
		return (
			<div className="rounded-lg bg-white p-10 text-center shadow-sm">
				<span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
					<Inbox className="h-6 w-6 text-gray-400" aria-hidden="true" />
				</span>
				<p className="mt-4 font-medium text-gray-900">
					{hasActiveFilters ? "Ничего не найдено" : "Пока нет ни одного визита"}
				</p>
				<p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
					{hasActiveFilters
						? "Измените поисковый запрос или сбросьте фильтры."
						: "Визиты появятся здесь, как только кто-то откроет сайт или отсканирует QR-код мероприятия."}
				</p>

				{hasActiveFilters && onResetFilters && (
					<button
						type="button"
						onClick={onResetFilters}
						className="mt-4 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						Сбросить фильтры
					</button>
				)}
			</div>
		);
	}

	const toggle = (id: number) => {
		setExpandedId((current) => (current === id ? null : id));
	};

	return (
		<>
			<div className="hidden overflow-x-auto rounded-lg bg-white shadow-sm md:block">
				<table className="w-full min-w-[760px] text-left text-sm">
					<thead className="bg-gray-100 text-gray-600">
						<tr>
							<th scope="col" className="px-4 py-3 font-medium">
								Дата
							</th>
							<th scope="col" className="px-4 py-3 font-medium">
								Мероприятие
							</th>
							<th scope="col" className="px-4 py-3 font-medium">
								Устройство
							</th>
							<th scope="col" className="px-4 py-3 font-medium">
								Экран
							</th>
							<th scope="col" className="px-4 py-3 font-medium">
								Хеш
							</th>
							<th scope="col" className="px-4 py-3 text-right font-medium">
								<span className="sr-only">Детали</span>
							</th>
						</tr>
					</thead>

					<tbody>
						{visits.map((visit) => {
							const isExpanded = expandedId === visit.id;
							const detailsId = `visit-details-${visit.id}`;

							return (
								<Fragment key={visit.id}>
									<VisitRow
										visit={visit}
										isExpanded={isExpanded}
										onToggle={() => toggle(visit.id)}
										detailsId={detailsId}
									/>

									{isExpanded && (
										<tr id={detailsId}>
											<td
												colSpan={6}
												className="border-b border-gray-100 bg-gray-50 px-4 py-4"
											>
												<VisitDetails visit={visit} />
											</td>
										</tr>
									)}
								</Fragment>
							);
						})}
					</tbody>
				</table>
			</div>

			<div className="flex flex-col gap-4 md:hidden">
				{visits.map((visit) => {
					const isExpanded = expandedId === visit.id;
					const detailsId = `visit-card-details-${visit.id}`;
					const { raw_data: rawData } = visit;

					return (
						<article
							key={visit.id}
							className="rounded-lg bg-white p-4 shadow-sm"
						>
							<p className="font-medium text-gray-900">
								{visit.event_name ?? "Прямой заход"}
							</p>
							<p className="mt-1 text-xs text-gray-500">
								{formatDateTime(visit.created_at)}
							</p>

							<div className="mt-3 flex flex-wrap items-center gap-2">
								<span className="rounded-lg bg-blue-50 px-2 py-1 font-mono text-xs text-blue-600">
									{formatHash(visit.fingerprint_hash, 8)}
								</span>
								<CopyHashButton hash={visit.fingerprint_hash} />
							</div>

							<dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
								<div>
									<dt className="text-xs text-gray-500">Устройство</dt>
									<dd className="mt-1 break-words text-gray-900">
										{rawData.platform}
									</dd>
								</div>
								<div>
									<dt className="text-xs text-gray-500">Экран</dt>
									<dd className="mt-1 text-gray-900">
										{rawData.screen_width}×{rawData.screen_height}
									</dd>
								</div>
							</dl>

							<button
								type="button"
								onClick={() => toggle(visit.id)}
								aria-expanded={isExpanded}
								aria-controls={detailsId}
								className="mt-3 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-blue-600 transition-colors hover:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
							>
								{isExpanded ? "Свернуть" : "Подробнее"}
								<ChevronDown
									className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
									aria-hidden="true"
								/>
							</button>

							{isExpanded && (
								<div
									id={detailsId}
									className="mt-3 border-t border-gray-100 pt-3"
								>
									<VisitDetails visit={visit} />
								</div>
							)}
						</article>
					);
				})}
			</div>
		</>
	);
}
