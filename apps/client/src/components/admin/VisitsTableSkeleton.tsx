import Skeleton from "../ui/Skeleton.tsx";

const rows = [0, 1, 2, 3, 4];
const cards = [0, 1, 2];

/** Скелетон таблицы визитов: пока данные грузятся, показываем структуру. */
export default function VisitsTableSkeleton() {
	return (
		<div aria-busy="true">
			<p className="sr-only">Загружаем визиты…</p>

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
						{rows.map((row) => (
							<tr key={row}>
								<td className="border-b border-gray-100 px-4 py-3">
									<Skeleton className="h-4 w-28" />
								</td>
								<td className="border-b border-gray-100 px-4 py-3">
									<Skeleton className="h-4 w-40" />
								</td>
								<td className="border-b border-gray-100 px-4 py-3">
									<Skeleton className="h-4 w-44" />
								</td>
								<td className="border-b border-gray-100 px-4 py-3">
									<Skeleton className="h-4 w-20" />
								</td>
								<td className="border-b border-gray-100 px-4 py-3">
									<Skeleton className="h-4 w-24" />
								</td>
								<td className="border-b border-gray-100 px-4 py-3">
									<Skeleton className="ml-auto h-6 w-24" />
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			<div className="flex flex-col gap-4 md:hidden">
				{cards.map((card) => (
					<div key={card} className="rounded-lg bg-white p-4 shadow-sm">
						<div className="flex items-start justify-between gap-3">
							<div className="flex-1">
								<Skeleton className="h-4 w-40" />
								<Skeleton className="mt-2 h-3 w-24" />
							</div>
							<Skeleton className="h-6 w-20" />
						</div>
						<div className="mt-4 grid grid-cols-2 gap-3">
							<div>
								<Skeleton className="h-3 w-16" />
								<Skeleton className="mt-2 h-4 w-20" />
							</div>
							<div>
								<Skeleton className="h-3 w-12" />
								<Skeleton className="mt-2 h-4 w-16" />
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
