import {
  getOffsetFromTimezoneId,
  IANA_TIMEZONE_CACHE_SIZE,
  isIanaTimezone,
} from "./getOffsetFromTimezoneId";

it("Test getOffsetFromTimezoneId", async () => {
  const date = new Date(2023, 6, 2, 14, 30);

  const offset = getOffsetFromTimezoneId("America/New_York", date);

  expect(offset).toBe(-14400000);
});

it("Test getOffsetFromTimezoneId - dont throw when custom not provided timezone", async () => {
  // https://github.com/Neuvernetzung/ts-ics/issues/104
  const date = new Date(2023, 6, 2, 14, 30);

  expect(() =>
    getOffsetFromTimezoneId("Customized unknown Time Zone", date)
  ).not.toThrow();
});

it("Test getOffsetFromTimezoneId - unknown timezone returns NaN instead of the process offset", async () => {
  // https://github.com/Neuvernetzung/ts-ics/issues/275
  const date = new Date(2023, 6, 2, 14, 30);

  expect(getOffsetFromTimezoneId("Foo/Bar", date)).toBeNaN();
});

it("Test isIanaTimezone - stays correct past the cache limit (#279)", async () => {
  for (let i = 0; i <= IANA_TIMEZONE_CACHE_SIZE; i += 1)
    expect(isIanaTimezone(`Unknown/Zone${i}`)).toBe(false);

  expect(isIanaTimezone("Europe/Berlin")).toBe(true);
  expect(isIanaTimezone("Unknown/Zone0")).toBe(false);
});
