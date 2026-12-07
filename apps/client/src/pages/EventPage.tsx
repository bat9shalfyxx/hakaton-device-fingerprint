import { CalendarDays } from "lucide-react";
import { Link, useParams } from "react-router-dom";

export default function EventPage() {
	const { slug } = useParams<{ slug: string }>();

	return (
		<section className="mx-auto max-w-xl">
			<div className="rounded-lg bg-white p-6 shadow-sm">
				<div className="flex items-center gap-2 text-blue-600">
					<CalendarDays className="h-5 w-5" aria-hidden="true" />
					<p className="text-sm font-medium">Мероприятие</p>
				</div>

				<h1 className="mt-2 text-2xl font-semibold text-gray-900">
					Вы пришли по ссылке мероприятия
				</h1>

				<dl className="mt-6 rounded-lg bg-gray-50 p-4">
					<dt className="text-sm text-gray-500">Slug мероприятия</dt>
					<dd className="mt-1 font-mono text-gray-900">{slug ?? "—"}</dd>
				</dl>

				<p className="mt-6 text-sm text-gray-500">
					Название и данные мероприятия появятся на следующих этапах.
				</p>

				<Link
					to="/"
					className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white border border-gray-300 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
				>
					На главную
				</Link>
			</div>
		</section>
	);
}
