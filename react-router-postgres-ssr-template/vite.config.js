import workersLint from "@cloudflare/oxlint-config/vite-plus";
import { reactRouter } from "@react-router/dev/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
	fmt: {
		printWidth: 80,
		useTabs: true,
		sortPackageJson: false,
		ignorePatterns: [
			"worker-configuration.d.ts",
			"env.d.ts",
			".react-router/**",
			".astro/**",
			".open-next/**",
			"build/**",
			"dist/**",
			"package-lock.json",
		],
	},
	lint: {
		extends: [workersLint],
		env: workersLint.env,
		overrides: [
			{
				// These server modules send events to Workers Logs.
				files: [
					"api/books-service.js",
					"app/entry.server.jsx",
					"app/layouts/book-layout.jsx",
					"app/routes/bookId.jsx",
					"app/routes/books.jsx",
					"app/routes/genreId.jsx",
				],
				rules: { "no-console": ["error", { allow: ["log", "warn", "error"] }] },
			},
		],
		ignorePatterns: [
			...workersLint.ignorePatterns,
			"worker-configuration.d.ts",
			"env.d.ts",
			".react-router/**",
			".astro/**",
			".open-next/**",
			"build/**",
			"dist/**",
		],
	},
	plugins: [cloudflare({ viteEnvironment: { name: "ssr" } }), reactRouter()],
});
