import type { IcsCalendar } from "@/types";
import { invertKeys, keysFromObject } from "./utils";

export type IcsCalendarObjectKey = Exclude<
  keyof IcsCalendar,
  "events" | "timezones" | "nonStandard" | "iana" | "unknownComponents" | "todos" | "journals" | "freeBusy"
>;
export type IcsCalendarObjectKeys = IcsCalendarObjectKey[];

export const VCALENDAR_TO_KEYS = {
  method: "METHOD",
  calendarScale: "CALSCALE",
  prodId: "PRODID",
  version: "VERSION",
  names: "NAME",
  descriptions: "DESCRIPTION",
  uid: "UID",
  lastModified: "LAST-MODIFIED",
  url: "URL",
  categories: "CATEGORIES",
  refreshInterval: "REFRESH-INTERVAL",
  source: "SOURCE",
  color: "COLOR",
  images: "IMAGE",
} as const satisfies Record<IcsCalendarObjectKey, string>;

export const VCALENDAR_TO_OBJECT_KEYS = invertKeys(VCALENDAR_TO_KEYS);

/** Read into `names` when a calendar has no NAME, and written next to NAME for clients without RFC 7986 support. */
export const VCALENDAR_NAME_FALLBACK_KEY = "X-WR-CALNAME";

export type IcsCalendarKey = keyof typeof VCALENDAR_TO_OBJECT_KEYS;
export type IcsCalendarKeys = IcsCalendarKey[];

export const VCALENDAR_KEYS = keysFromObject(VCALENDAR_TO_OBJECT_KEYS);

export const VCALENDAR_OBJECT_KEYS = keysFromObject(VCALENDAR_TO_KEYS);
