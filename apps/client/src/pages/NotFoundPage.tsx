import { Home, SearchX } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
	return (
		<section className="mx-auto max-w-md text-center">
			<SearchX className="mx-auto h-8 w-8 text-gray-400" aria-hidden="true" />
			<p className="mt-4 text-sm font-medium text-blue-600">Ошибка 404</p>
			<h1 className="mt-1 text-2xl font-semibold text-gray-900">
				Страница не найдена
			</h1>
			<p className="mt-2 text-gray-500">
				Возможно, ссылка устарела или адрес введён с ошибкой.
			</p>

			<Link
				to="/"
				className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
			>
				<Home className="h-4 w-4" aria-hidden="true" />
				На главную
			</Link>
		</section>
	);
}
