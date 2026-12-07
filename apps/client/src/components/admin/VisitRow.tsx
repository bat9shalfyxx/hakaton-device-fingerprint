import { ChevronDown } from "lucide-react";
import { formatDateTime, formatHash } from "../../lib/format.ts";
import type { VisitDto } from "../../types/visit.type.ts";
import CopyHashButton from "./CopyHashButton.tsx";

interface VisitRowProps {
	visit: VisitDto;
	isExpanded: boolean;
	onToggle: () => void;
	detailsId: string;
}

/** Строка таблицы визитов (desktop). Детали раскрываются отдельной строкой. */
export default function VisitRow({
	visit,
	isExpanded,
	onToggle,
	detailsId,
}: VisitRowProps) {
	const { raw_data: rawData } = visit;

	return (
		<tr className="transition-colors hover:bg-gray-50">
			<td className="whitespace-nowrap border-b border-gray-100 px-4 py-3 text-gray-900">
				{formatDateTime(visit.created_at)}
			</td>

			<td className="border-b border-gray-100 px-4 py-3">
				{visit.event_name !== null ? (
					<>
						<span className="text-gray-900">{visit.event_name}</span>
						<span className="block text-xs text-gray-500">
							{visit.event_slug}
						</span>
					</>
				) : (
					<span className="text-gray-500">Прямой заход</span>
				)}
			</td>

			<td className="border-b border-gray-100 px-4 py-3">
				<span className="text-gray-900">{rawData.platform}</span>
				<span
					className="block max-w-xs truncate text-xs text-gray-500"
					title={rawData.user_agent}
				>
					{rawData.user_agent}
				</span>
			</td>

			<td className="whitespace-nowrap border-b border-gray-100 px-4 py-3 text-gray-900">
				{rawData.screen_width}×{rawData.screen_height}
				<span className="block text-xs text-gray-500">
					DPR {rawData.device_pixel_ratio}
				</span>
			</td>

			<td className="border-b border-gray-100 px-4 py-3">
				<div className="flex items-center gap-2">
					<span
						className="font-mono text-xs text-gray-700"
						title={visit.fingerprint_hash}
					>
						{formatHash(visit.fingerprint_hash)}
					</span>
					<CopyHashButton hash={visit.fingerprint_hash} />
				</div>
			</td>

			<td className="border-b border-gray-100 px-4 py-3 text-right">
				<button
					type="button"
					onClick={onToggle}
					aria-expanded={isExpanded}
					aria-controls={detailsId}
					className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-blue-600 transition-colors hover:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				>
					{isExpanded ? "Свернуть" : "Подробнее"}
					<ChevronDown
						className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
						aria-hidden="true"
					/>
				</button>
			</td>
		</tr>
	);
}
