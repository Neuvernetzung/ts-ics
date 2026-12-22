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
  const defaultLocale = "en-US"; // Muss en-US sein, da bei anderen Timezones z.B. de-DE new Date() parsen nicht funktioniert.

  const utcDate = new Date(
    date.toLocaleString(defaultLocale, { timeZone: "UTC" })
  );

  try {
    const tzDate = new Date(date.toLocaleString(defaultLocale, { timeZone }));
    return tzDate.getTime() - utcDate.getTime();
  } catch {
    // Unknown timezone (RangeError) - https://github.com/Neuvernetzung/ts-ics/issues/104, #275
    return Number.NaN;
  }
};

/**
 * Upper bound for cached ids. TZIDs come from parsed input and the runtime accepts any case variant
 * (`EUROPE/berlin`) and offsets (`+01:00`), so the set of ids is unbounded.
 */
export const IANA_TIMEZONE_CACHE_SIZE = 1000;

const ianaTimezoneCache = new Map<string, boolean>();

/**
 * Whether the runtime knows the IANA timezone, i.e. `getOffsetFromTimezoneId` does not return `NaN` for it.
 * Cached per id, so it is cheap to call for every date (#279). The cache is cleared once it holds
 * `IANA_TIMEZONE_CACHE_SIZE` ids, so input with many distinct TZIDs cannot grow it without bound.
 */
export const isIanaTimezone = (timeZone: string): boolean => {
  const cached = ianaTimezoneCache.get(timeZone);
  if (cached !== undefined) return cached;

  let valid: boolean;

  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    valid = true;
  } catch {
    valid = false;
  }

  if (ianaTimezoneCache.size >= IANA_TIMEZONE_CACHE_SIZE)
    ianaTimezoneCache.clear();

  ianaTimezoneCache.set(timeZone, valid);

  return valid;
};
