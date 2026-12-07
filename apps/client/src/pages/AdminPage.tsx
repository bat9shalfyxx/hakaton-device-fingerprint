import { ListChecks } from "lucide-react";

export default function AdminPage() {
	return (
		<section>
			<h1 className="text-2xl font-semibold text-gray-900">Визиты</h1>
			<p className="mt-1 text-gray-500">
				Список посещений и статистика по мероприятиям.
			</p>

			<div className="mt-6 rounded-lg border border-gray-200 bg-white p-10 text-center shadow-sm">
				<ListChecks
					className="mx-auto h-6 w-6 text-gray-400"
					aria-hidden="true"
				/>
				<p className="mt-3 text-gray-500">
					Данных пока нет. Таблица визитов появится на следующем этапе.
				</p>
			</div>
		</section>
	);
}
