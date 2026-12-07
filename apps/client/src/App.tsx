import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminLayout from "./layouts/AdminLayout.tsx";
import PublicLayout from "./layouts/PublicLayout.tsx";
import AdminPage from "./pages/AdminPage.tsx";
import EventPage from "./pages/EventPage.tsx";
import LandingPage from "./pages/LandingPage.tsx";
import NotFoundPage from "./pages/NotFoundPage.tsx";

function App() {
	return (
		<BrowserRouter>
			<Routes>
				<Route element={<PublicLayout />}>
					<Route path="/" element={<LandingPage />} />
					<Route path="/event/:slug" element={<EventPage />} />
					<Route path="*" element={<NotFoundPage />} />
				</Route>

				<Route path="/admin" element={<AdminLayout />}>
					<Route index element={<AdminPage />} />
				</Route>
			</Routes>
		</BrowserRouter>
	);
}

export default App;
