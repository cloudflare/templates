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
				// These server modules send events to Workers Logs.
				files: [
					"src/ask/decontextualize.ts",
					"src/ask/index.ts",
					"src/ask/summarize.ts",
				],
				rules: { "no-console": ["error", { allow: ["warn", "error"] }] },
			},
			{
				// Browser chat modules report load errors and fallback warnings.
				files: [
					"public/conversation-manager.js",
					"public/display_map.js",
					"public/fp-chat-interface.js",
					"public/fp-chat-interface-snippet.js",
					"public/nlweb-dropdown-chat.js",
				],
				rules: { "no-console": ["error", { allow: ["warn", "error"] }] },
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
