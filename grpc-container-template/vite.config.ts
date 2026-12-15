import workersLint from "@cloudflare/oxlint-config/vite-plus";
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
				// The gRPC container uses CommonJS and streams events to stdout.
				files: ["container/client.js", "container/server.js"],
				rules: {
					"typescript/no-require-imports": "off",
					"no-console": ["error", { allow: ["log", "error", "warn"] }],
				},
			},
			{
				files: ["scripts/smoke-test.mjs"],
				rules: { "no-console": ["error", { allow: ["log", "error", "warn"] }] },
			},
			{
				// These server modules send events to Workers Logs.
				files: ["src/index.ts"],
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
});
