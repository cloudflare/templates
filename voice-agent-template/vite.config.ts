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
				// Proxying the AI binding must preserve its original receiver.
				files: ["src/voice/voiceAIBinding.ts"],
				rules: {
					"quality/no-reflect-apply": "off",
					"quality/no-reflect-get": "off",
					"typescript/unbound-method": "off",
					"@nkzw/no-instanceof": "off",
				},
			},
			{
				// Tool results cross the SDK boundary before their shapes are known.
				files: ["src/voice/docsTools.ts", "test/docsTools.test.ts"],
				rules: { "quality/no-unknown-returns": "off" },
			},
			{
				// These guards check arbitrary input before reading model-specific keys.
				files: ["src/voice/voiceAIBinding.ts", "src/voice/config.ts"],
				rules: { "quality/no-unsafe-dictionary-type": "off" },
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
