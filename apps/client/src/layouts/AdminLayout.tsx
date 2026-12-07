import { ArrowLeft, LayoutDashboard } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

export default function AdminLayout() {
	return (
		<div className="flex min-h-screen flex-col bg-gray-50 text-gray-900">
			<header className="border-b border-gray-200 bg-white">
				<div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
					<Link
						to="/admin"
						className="flex items-center gap-2 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						<LayoutDashboard
							className="h-5 w-5 text-blue-600"
							aria-hidden="true"
						/>
						<span className="text-lg font-semibold">Админ-панель</span>
					</Link>

					<nav
						aria-label="Разделы админ-панели"
						className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4"
					>
						<NavLink
							to="/admin"
							end
							className={({ isActive }) =>
								`rounded-lg px-3 py-2 text-sm transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none ${
									isActive
										? "bg-blue-50 font-medium text-blue-600"
										: "text-gray-700 hover:bg-gray-50"
								}`
							}
						>
							Визиты
						</NavLink>
						<Link
							to="/"
							className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
						>
							<ArrowLeft className="h-4 w-4" aria-hidden="true" />
							На сайт
						</Link>
					</nav>
				</div>
			</header>

			<main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
				<Outlet />
			</main>
		</div>
	);
}
