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
				files: ["src/**/*.astro"],
				globals: { Astro: "readonly" },
			},
			{
				// shadcn/ui generates namespace imports for React and Radix primitives.
				files: ["src/components/ui/*.tsx"],
				rules: {
					"import/no-namespace": [
						"error",
						{ ignore: ["react", "@radix-ui/*"] },
					],
				},
			},
			{
				// These server-rendered tables use TanStack v8 without React Compiler.
				files: [
					"src/components/admin/customers-table.tsx",
					"src/components/admin/subscriptions-table.tsx",
				],
				rules: { "react/incompatible-library": "off" },
			},
			{
				// These server modules send events to Workers Logs.
				files: [
					"src/lib/api.ts",
					"src/lib/services/subscription.ts",
					"src/workflows/customer_workflow.ts",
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
});
