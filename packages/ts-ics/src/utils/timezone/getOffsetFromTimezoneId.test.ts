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

/**
 * The `toLocaleString` implementation before #280 as reference, but parsing the wall clock as UTC,
 * since parsing it in the process timezone breaks in that timezone's DST gaps and folds.
 */
const legacyOffset = (timeZone: string, date: Date) =>
  new Date(`${date.toLocaleString("en-US", { timeZone })} UTC`).getTime() -
  new Date(`${date.toLocaleString("en-US", { timeZone: "UTC" })} UTC`).getTime();

it("Test getOffsetFromTimezoneId - matches the toLocaleString offsets (#280)", async () => {
  const zones = [
    "Europe/Berlin",
    "America/New_York",
    "Australia/Lord_Howe",
    "Asia/Kathmandu",
    "Pacific/Chatham",
    "America/St_Johns",
    "UTC",
  ];
  const start = Date.UTC(2023, 0, 1);

  for (const zone of zones)
    for (let i = 0; i < 400; i += 1) {
      const date = new Date(start + i * 22 * 3600 * 1000 + i * 1234);
      expect(getOffsetFromTimezoneId(zone, date)).toBe(legacyOffset(zone, date));
    }
});

it("Test getOffsetFromTimezoneId - midnight and DST transitions (#280)", async () => {
  // 00:30 local - h23 must not format midnight as 24.
  expect(
    getOffsetFromTimezoneId("Europe/Berlin", new Date("2023-07-01T22:30:00Z"))
  ).toBe(2 * 3600 * 1000);
  // Just before and after the switch to CEST on 2023-03-26 01:00 UTC.
  expect(
    getOffsetFromTimezoneId("Europe/Berlin", new Date("2023-03-26T00:59:59.999Z"))
  ).toBe(3600 * 1000);
  expect(
    getOffsetFromTimezoneId("Europe/Berlin", new Date("2023-03-26T01:00:00Z"))
  ).toBe(2 * 3600 * 1000);
});

it("Test getOffsetFromTimezoneId - does not depend on the process timezone (#280)", async () => {
  // 03:06 on 2023-10-29 in Lord Howe is a wall clock inside the Europe/Berlin DST fold.
  expect(
    getOffsetFromTimezoneId("Australia/Lord_Howe", new Date("2023-10-28T16:06:44Z"))
  ).toBe(11 * 3600 * 1000);
});

it("Test getOffsetFromTimezoneId - years before 100 and invalid dates (#280)", async () => {
  const early = new Date(Date.UTC(2000, 5, 15, 12));
  early.setUTCFullYear(50);

  expect(getOffsetFromTimezoneId("UTC", early)).toBe(0);
  expect(getOffsetFromTimezoneId("Asia/Tokyo", early)).toBe(
    legacyOffset("Asia/Tokyo", new Date(Date.UTC(1800, 5, 15, 12)))
  );
  expect(getOffsetFromTimezoneId("Europe/Berlin", new Date(Number.NaN))).toBeNaN();
});
