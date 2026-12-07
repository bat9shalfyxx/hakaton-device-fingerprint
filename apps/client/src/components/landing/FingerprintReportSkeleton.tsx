import Skeleton from "../ui/Skeleton.tsx";

const items = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/** Плейсхолдер отчёта: пока браузерные данные не собраны. */
export default function FingerprintReportSkeleton() {
	return (
		<section className="rounded-lg bg-white p-6 shadow-sm" aria-busy="true">
			<p className="sr-only">Собираем данные устройства…</p>

			<Skeleton className="h-5 w-48" />
			<Skeleton className="mt-2 h-3 w-64" />

			<div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{items.map((item) => (
					<div key={item}>
						<Skeleton className="h-3 w-20" />
						<Skeleton className="mt-2 h-4 w-32" />
					</div>
				))}
			</div>
		</section>
	);
}
