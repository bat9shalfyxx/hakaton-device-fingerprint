import { Fingerprint } from "lucide-react";
import { Link, Outlet } from "react-router-dom";

export default function PublicLayout() {
	return (
		<div className="flex min-h-screen flex-col bg-gray-50 text-gray-900">
			<header className="border-b border-gray-200 bg-white">
				<div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4">
					<Link
						to="/"
						className="flex items-center gap-2 rounded-lg text-blue-600 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						<Fingerprint className="h-5 w-5" aria-hidden="true" />
						<span className="text-lg font-semibold">Device Fingerprint</span>
					</Link>
					<span className="hidden text-sm text-gray-500 sm:inline">
						Приёмная комиссия
					</span>
				</div>
			</header>

			<main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
				<Outlet />
			</main>

			<footer className="border-t border-gray-200 bg-white">
				<div className="mx-auto w-full max-w-7xl px-4 py-6 text-sm text-gray-500">
					Device Fingerprint · сбор цифровых слепков устройств
				</div>
			</footer>
		</div>
	);
}
