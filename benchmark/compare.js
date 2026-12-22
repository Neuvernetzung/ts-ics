/* eslint-disable no-console */
/**
 * Compares benchmark results of the base branch with those of a pull request and prints a
 * Markdown table. Each argument may be given several times (one file per round); the lowest
 * latency per task is used, which filters out most of the noise of shared CI runners.
 *
 * Usage: node benchmark/compare.js --base a.json [--base b.json] --head c.json [--head d.json]
 */
import { readFileSync } from "node:fs";

const COMMENT_MARKER = "<!-- ts-ics-benchmark -->";

/** Changes within this range (in %) are treated as noise. */
const THRESHOLD = 10;

const parseArgs = (argv) => {
  const files = { base: [], head: [] };

  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i]?.replace(/^--/, "");

    if (!(key in files) || !argv[i + 1])
      throw new Error(`Unexpected argument "${argv[i]}".`);

    files[key].push(argv[i + 1]);
  }

  if (!files.head.length) throw new Error("At least one --head file is required.");

  return files;
};

/** Lowest latency (ms) per task over all given result files. */
const readResults = (paths) => {
  const results = new Map();

  for (const path of paths)
    for (const { name, value } of JSON.parse(readFileSync(path, "utf-8"))) {
      const task = name.replace(/ - latency$/, "");
      const latency = Number(value);
      const previous = results.get(task);

      if (previous === undefined || latency < previous) results.set(task, latency);
    }

  return results;
};

const formatMs = (ms) =>
  ms === undefined ? "–" : ms < 1 ? `${ms.toFixed(3)} ms` : `${ms.toFixed(2)} ms`;

const formatChange = (base, head) => {
  if (base === undefined) return "🆕 new";
  if (head === undefined) return "🗑️ removed";

  const change = ((head - base) / base) * 100;
  const sign = change > 0 ? "+" : "";
  const icon =
    change > THRESHOLD ? "🔴" : change < -THRESHOLD ? "🟢" : "⚪";

  return `${icon} ${sign}${change.toFixed(1)} %`;
};

const compare = ({ base, head }) => {
  const baseResults = readResults(base);
  const headResults = readResults(head);

  const tasks = [...new Set([...headResults.keys(), ...baseResults.keys()])];

  const rows = tasks.map((task) => {
    const b = baseResults.get(task);
    const h = headResults.get(task);

    return `| ${task} | ${formatMs(b)} | ${formatMs(h)} | ${formatChange(b, h)} |`;
  });

  const regressions = tasks.filter((task) => {
    const b = baseResults.get(task);
    const h = headResults.get(task);

    return b !== undefined && h !== undefined && ((h - b) / b) * 100 > THRESHOLD;
  });

  return [
    COMMENT_MARKER,
    "## Benchmark",
    "",
    regressions.length
      ? `🔴 **${regressions.length} task(s) more than ${THRESHOLD} % slower than the base branch.**`
      : `No task is more than ${THRESHOLD} % slower than the base branch.`,
    "",
    "| Task | Base | PR | Change |",
    "| --- | ---: | ---: | ---: |",
    ...rows,
    "",
    `<sub>Median latency, lowest of ${head.length} interleaved round(s) on the same runner. 🔴/🟢 beyond ±${THRESHOLD} %, ⚪ within noise.</sub>`,
    "",
  ].join("\n");
};

console.log(compare(parseArgs(process.argv.slice(2))));
