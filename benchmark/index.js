/* eslint-disable no-console */
import { readFileSync, writeFileSync } from "node:fs";
import { Bench } from "tinybench";

import {
  convertIcsCalendar,
  generateIcsCalendar,
} from "../packages/ts-ics/dist/index.cjs";
import { parseIcsCalendar } from "../packages/schema-zod/dist/index.cjs";

import { fixtures } from "./fixtures.js";

const bench = new Bench({ name: "Calendar Benchmark", time: 100 });

const file = readFileSync("benchmark/calendar.ics", "utf-8");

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

console.log(bench.table());

writeFileSync(
  "bench_result.json",
  JSON.stringify(
    bench.tasks.flatMap((t) => [
      {
        name: `${t.name} - latency`,
        unit: "ms",
        value: t.result.latency.mean.toFixed(3),
      },
      // {
      //   name: `${t.name} - throughput`,
      //   unit: "ops/s",
      //   value: t.result?.throughput.mean.toFixed(0),
      // },
    ])
  )
);
