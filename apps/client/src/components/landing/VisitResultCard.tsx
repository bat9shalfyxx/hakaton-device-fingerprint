import { CircleCheck } from "lucide-react";
import { formatHash } from "../../lib/format.ts";

interface VisitResultCardProps {
	visitId: number;
	fingerprintHash: string;
}

/** Результат успешной отправки: id визита и короткий хеш. */
export default function VisitResultCard({
	visitId,
	fingerprintHash,
}: VisitResultCardProps) {
	return (
		<section className="rounded-lg bg-white p-6 shadow-sm">
			<div className="flex items-center gap-2 text-blue-600">
				<CircleCheck className="h-5 w-5" aria-hidden="true" />
				<p className="text-sm font-medium">Визит создан</p>
			</div>

			<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div>
					<p className="text-xs text-gray-500">ID визита</p>
					<p className="mt-1 text-2xl font-semibold text-gray-900">
						#{visitId}
					</p>
				</div>

				<div>
					<p className="text-xs text-gray-500">Хеш слепка</p>
					<p
						className="mt-1 font-mono text-sm text-gray-900"
						title={fingerprintHash}
					>
						{formatHash(fingerprintHash, 16)}
					</p>
				</div>
			</div>

			<p className="mt-4 text-xs text-gray-500">
				SHA-256 посчитан на сервере по 6 полям. Полный хеш виден в админ-панели.
			</p>
		</section>
	);
}
