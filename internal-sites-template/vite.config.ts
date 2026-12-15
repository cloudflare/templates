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
				// Fetch fixtures accept arbitrary JSON as well as native body types.
				files: ["test/fetch-mock.ts"],
				rules: { "quality/no-unsafe-dictionary-type": "off" },
			},
			{
				// Standalone Node provisioning scripts use CommonJS and print progress.
				files: ["scripts/setup.js", "scripts/test-setup.js"],
				rules: {
					"typescript/no-require-imports": "off",
					"no-console": ["error", { allow: ["log", "warn", "error"] }],
				},
			},
			{
				// Distinguish Web Platform responses from identity objects and body types.
				files: ["src/index.ts", "test/fetch-mock.ts", "test/resource.spec.ts"],
				rules: { "@nkzw/no-instanceof": "off" },
			},
			{
				// D1 and fetch fixtures mock only the methods under test.
				files: [
					"test/index.spec.ts",
					"test/resource.spec.ts",
					"test/fetch-mock.ts",
				],
				rules: { "typescript/no-unsafe-type-assertion": "off" },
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
