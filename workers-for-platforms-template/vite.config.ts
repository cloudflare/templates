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
				// These CommonJS setup commands report progress to the terminal.
				files: ["scripts/setup.js", "scripts/setup-quick.js"],
				rules: {
					"no-console": ["error", { allow: ["log", "error"] }],
					"typescript/no-require-imports": [
						"error",
						{ allow: ["^node:", "^[.]/setup-utils$"] },
					],
				},
			},
			{
				// These server modules send events to Workers Logs.
				files: ["src/cloudflare-api.ts", "src/index.ts", "src/resource.ts"],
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
