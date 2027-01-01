import { convertIcsDuration, generateIcsDuration } from "@/lib";
import type { IcsDuration } from "@/types";
import { getDurationFromInterval } from "@/utils";

it("Duration is generated correctly", () => {
  const duration: IcsDuration = {
    weeks: 1,
    days: 15,
    hours: 5,
    minutes: 10,
    seconds: 20,
  };

  const durationString = generateIcsDuration(duration);

  expect(durationString).toBe("P22DT5H10M20S");
});

describe("Follows the dur-value grammar of RFC 5545 §3.3.6", () => {
  it.each<[string, IcsDuration]>([
    ["P2W", { weeks: 2 }],
    ["P2W", { weeks: 2, days: 0, hours: 0, minutes: 0, seconds: 0 }],
    ["P9D", { weeks: 1, days: 2 }],
    ["P7DT2H", { weeks: 1, hours: 2 }],
    ["-P9DT3H", { before: true, weeks: 1, days: 2, hours: 3 }],
    ["PT1H0M30S", { hours: 1, seconds: 30 }],
    ["P1DT5S", { days: 1, seconds: 5 }],
  ])("writes %s", (expected, duration) => {
    expect(generateIcsDuration(duration)).toBe(expected);
  });

  it.each([
    ["P0DT1H0M0S", 60 * 60],
    ["P1W", 7 * 24 * 60 * 60],
    ["P8DT0H0M30S", 8 * 24 * 60 * 60 + 30],
  ])("writes %s for the duration of an interval", (expected, seconds) => {
    const start = new Date("2025-01-01T10:00:00Z");
    const end = new Date(start.getTime() + seconds * 1000);

    expect(generateIcsDuration(getDurationFromInterval(start, end))).toBe(
      expected
    );
  });

  it("writes a parsed duration with weeks and days as days", () => {
    const duration = convertIcsDuration(undefined, { value: "P1W2DT3H" });

    expect(duration).toEqual({ weeks: 1, days: 2, hours: 3 });
    expect(generateIcsDuration(duration)).toBe("P9DT3H");
  });
});

it("Handles 0 values correctly - #194", () => {
  const duration: IcsDuration = {
    hours: 0,
    minutes: 0,
    seconds: 0,
  };

  const durationString = generateIcsDuration(duration);

  expect(durationString).toContain("PT0H0M0S");
});

describe("Handles empty object correctly - gh#194", () => {
  it("Empty object", () => {
    const duration: IcsDuration = {};

    const durationString = generateIcsDuration(duration);

    expect(durationString).toBe(undefined);
  });

  it("Only undefined values in object", () => {
    const duration: IcsDuration = { minutes: undefined, seconds: undefined };

    const durationString = generateIcsDuration(duration);

    expect(durationString).toBe(undefined);
  });

  it("Only undefined values in object but true before value", () => {
    const duration: IcsDuration = { before: true, minutes: undefined };

    const durationString = generateIcsDuration(duration);

    expect(durationString).toBe(undefined);
  });
});
