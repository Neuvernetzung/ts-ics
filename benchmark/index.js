/* eslint-disable no-console */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Bench } from "tinybench";

import { fixtures } from "./fixtures.js";

const benchmarkDir = fileURLToPath(new URL(".", import.meta.url));

/**
 * Root of the checkout whose builds are measured. Defaults to this repository; the PR workflow
 * points it at a checkout of the base branch, so both sides run the same benchmark and fixtures.
 */
const packagesRoot = resolve(
  process.env.BENCH_PACKAGES_ROOT ?? resolve(benchmarkDir, "..")
);
const outputFile = process.env.BENCH_OUTPUT ?? "bench_result.json";

const require = createRequire(resolve(packagesRoot, "package.json"));

const { convertIcsCalendar, generateIcsCalendar } = require(
  resolve(packagesRoot, "packages/ts-ics/dist/index.cjs")
);
const { parseIcsCalendar } = require(
  resolve(packagesRoot, "packages/schema-zod/dist/index.cjs")
);

const bench = new Bench({ name: "Calendar Benchmark", time: 100 });

const file = readFileSync(resolve(benchmarkDir, "calendar.ics"), "utf-8");

const parsed = parseIcsCalendar(file);

// Original small fixture, names kept so the benchmark history stays continuous.
bench
  .add("parse Calendar", () => {
    parseIcsCalendar(file);
  })
  .add("generate Calendar", () => {
    generateIcsCalendar(parsed);
  });

// Generated fixtures covering the hot paths (#282).
for (const [name, ics] of Object.entries(fixtures)) {
  const calendar = convertIcsCalendar(undefined, ics);

  if (!calendar.events?.length)
    throw new Error(`Fixture "${name}" parsed without events.`);

  bench
    .add(`parse ${name} (no schema)`, () => {
      convertIcsCalendar(undefined, ics);
    })
    .add(`parse ${name} (zod)`, () => {
      parseIcsCalendar(ics);
    })
    .add(`generate ${name}`, () => {
      generateIcsCalendar(calendar);
    });
}

await bench.run();

console.log(`Measured: ${packagesRoot}`);
console.log(bench.table());

writeFileSync(
  outputFile,
  JSON.stringify(
    bench.tasks.flatMap((t) => [
      {
        name: `${t.name} - latency`,
        unit: "ms",
        value: t.result.latency.mean.toFixed(3),
      },
    ])
  )
);
