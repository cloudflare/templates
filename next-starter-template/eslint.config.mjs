import { FlatCompat } from "@eslint/eslintrc";

const __dirname = import.meta.dirname;

const compat = new FlatCompat({
	baseDirectory: __dirname,
});

const eslintConfig = [
	...compat.extends("next/core-web-vitals", "next/typescript"),
];

export default eslintConfig;
