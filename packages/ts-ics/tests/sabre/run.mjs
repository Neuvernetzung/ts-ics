// #296: runs the conformance and round trip tests, which write every case to a temporary
// folder, then checks the cases with sabre/vobject (validate.php). Needs PHP and
// `composer install --working-dir tests/sabre`; set PHP to use another PHP binary.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

if (!existsSync(join(here, "vendor", "autoload.php"))) {
	console.error(
		"sabre/vobject is missing: run `composer install --working-dir tests/sabre` first.",
	);
	process.exit(1);
}

const cases = mkdtempSync(join(tmpdir(), "ts-ics-sabre-"));

const run = (command, args, env) =>
	spawnSync(command, args, {
		stdio: "inherit",
		env: { ...process.env, ...env },
		shell: process.platform === "win32",
	}).status ?? 1;

try {
	const tests = run("npx", ["vitest", "run", "tests/conformance", "tests/roundtrip"], {
		SABRE_CASES_DIR: cases,
	});
	if (tests !== 0) process.exitCode = tests;
	else
		process.exitCode = run(process.env.PHP ?? "php", [
			join(here, "validate.php"),
			cases,
		]);
} finally {
	rmSync(cases, { recursive: true, force: true });
}
