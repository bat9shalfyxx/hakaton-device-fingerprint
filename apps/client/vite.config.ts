import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss()],
	server: {
		port: 5173,
		proxy: {
			// Все запросы, начинающиеся с /api, проксируются на Spring Boot
			"/api": {
				target: "http://localhost:8080",
				changeOrigin: true,
			},
		},
	},
});
