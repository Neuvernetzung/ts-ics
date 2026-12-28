import { defineConfig } from "@rslib/core";

export default defineConfig({
	lib: [
		{ format: "esm", syntax: "es2022", dts: { autoExtension: true } },
		{ format: "cjs", syntax: "es2022", dts: { autoExtension: true } },
	],
	source: {
		tsconfigPath: "./tsconfig.build.json",
		entry: { index: "./src/index.ts" },
	},
	output: {
		target: "node",
		minify: true,
		cleanDistPath: true,
	},
});
