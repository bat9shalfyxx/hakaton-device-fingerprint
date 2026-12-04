import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [react()],
	server: {
		port: 5173, // Порт фронтенда
		proxy: {
			// Все запросы, начинающиеся с /api, будут перенаправляться на Django
			"/api": {
				target: "http://localhost:8000", // Адрес вашего Django-сервера
				changeOrigin: true,
			},
		},
	},
});
