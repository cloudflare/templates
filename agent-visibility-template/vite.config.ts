import workersLint from "@cloudflare/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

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
				files: ["src/worker/index.ts"],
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
	optimizeDeps: {
		exclude: ["hono", "hono/cors"],
	},
	plugins: [react(), cloudflare({ remoteBindings: false })],
});
