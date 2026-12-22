/**
 * Upper bound for cached ids. TZIDs come from parsed input and the runtime accepts any case variant
 * (`EUROPE/berlin`) and offsets (`+01:00`), so the set of ids is unbounded.
 */
export const IANA_TIMEZONE_CACHE_SIZE = 1000;

/** One formatter per timezone id, or `null` if the runtime does not know the timezone. */
const formatterCache = new Map<string, Intl.DateTimeFormat | null>();

/**
 * Returns the cached `Intl.DateTimeFormat` for an IANA timezone, or `null` if the timezone is unknown.
 * Creating a formatter is expensive, so it is created once per id (#280). The cache is cleared once it
 * holds `IANA_TIMEZONE_CACHE_SIZE` ids, so input with many distinct TZIDs cannot grow it without bound.
 */
const getTimezoneFormatter = (timeZone: string): Intl.DateTimeFormat | null => {
  const cached = formatterCache.get(timeZone);
  if (cached !== undefined) return cached;

  let formatter: Intl.DateTimeFormat | null;

  try {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      era: "short",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });
  } catch {
    // Unknown timezone (RangeError) - https://github.com/Neuvernetzung/ts-ics/issues/104, #275
    formatter = null;
  }

  if (formatterCache.size >= IANA_TIMEZONE_CACHE_SIZE) formatterCache.clear();

  formatterCache.set(timeZone, formatter);

  return formatter;
};

/**
 * Returns the UTC offset in milliseconds of an IANA timezone at the given date,
 * or `NaN` if the timezone is unknown to the runtime.
 *
 * Never falls back to the process timezone, so results do not depend on the server's `TZ` (#275).
 */
export const getOffsetFromTimezoneId = (
  timeZone: string,
  date: Date
): number => {
  const formatter = getTimezoneFormatter(timeZone);
  const time = date.getTime();

  if (!formatter || Number.isNaN(time)) return Number.NaN;

  let era = "";
  let year = 0;
  let month = 0;
  let day = 0;
  let hour = 0;
  let minute = 0;
  let second = 0;

  for (const part of formatter.formatToParts(date)) {
    switch (part.type) {
      case "era":
        era = part.value;
        break;
      case "year":
        year = Number(part.value);
        break;
      case "month":
        month = Number(part.value);
        break;
      case "day":
        day = Number(part.value);
        break;
      case "hour":
        hour = Number(part.value);
        break;
      case "minute":
        minute = Number(part.value);
        break;
      case "second":
        second = Number(part.value);
        break;
    }
  }

  // `Date.UTC` maps years 0-99 to 1900-1999, so the year is set separately.
  const wallClock = new Date(Date.UTC(2000, 0, 1, hour, minute, second));
  wallClock.setUTCFullYear(era === "BC" ? 1 - year : year, month - 1, day);

  // The formatted wall clock has no milliseconds, so they are dropped from the instant as well.
  return wallClock.getTime() - (time - date.getUTCMilliseconds());
};

/**
 * Whether the runtime knows the IANA timezone, i.e. `getOffsetFromTimezoneId` does not return `NaN` for it.
 * Cached per id, so it is cheap to call for every date (#279).
 */
export const isIanaTimezone = (timeZone: string): boolean =>
  getTimezoneFormatter(timeZone) !== null;
