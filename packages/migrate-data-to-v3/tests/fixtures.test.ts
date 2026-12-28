import { convertIcsCalendar, generateIcsCalendar } from "ts-ics";
import {
  type IcsCalendar as V2IcsCalendarPublished,
  generateIcsCalendar as generateIcsCalendarV2,
} from "ts-ics-v2";

import { migrateCalendarToV3 } from "../src";
import { fixtures } from "./fixtures";

/** Keys of dates that RFC 5545 requires in UTC; v2 wrote them with a `TZID`, v3 in UTC. */
const UTC_DATE_KEYS = new Set(["created", "lastModified", "completed"]);

/**
 * Removes differences between the v2 and v3 output that do not change the meaning:
 * - v2 wrote every CAL-ADDRESS with an upper-case `MAILTO:`, v3 writes the URI as it is (`mailto:`).
 *   URI schemes are case-insensitive (RFC 3986 §3.1).
 * - v2 wrote CREATED, LAST-MODIFIED and COMPLETED with a `TZID`, v3 writes the same instant in UTC
 *   (RFC 5545 §3.8.7.1, §3.8.7.3, §3.8.2.1).
 */
const normalize = (value: unknown): unknown => {
  if (typeof value === "string") return value.replace(/^MAILTO:/, "mailto:");
  if (Array.isArray(value)) return value.map(normalize);
  if (value instanceof Date || value === null || typeof value !== "object")
    return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => {
      if (UTC_DATE_KEYS.has(key) && entry && typeof entry === "object") {
        const { timezone: _timezone, ...utc } = entry as { timezone?: string };
        return [key, normalize(utc)];
      }

      return [key, normalize(entry)];
    }),
  );
};

describe("a migrated v2 fixture generates the same calendar as v2", () => {
  it.each(fixtures)("$name", ({ calendar }) => {
    const v2Ics = generateIcsCalendarV2(calendar as V2IcsCalendarPublished);
    const v3Ics = generateIcsCalendar(migrateCalendarToV3(calendar));

    expect(normalize(convertIcsCalendar(undefined, v3Ics))).toEqual(
      normalize(convertIcsCalendar(undefined, v2Ics)),
    );
  });
});
