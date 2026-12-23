import type { IcsTodo } from "@/types";
import { invertKeys, keysFromObject } from "./utils";

export type IcsTodoObjectKey = Exclude<keyof IcsTodo, "nonStandard" | "iana" | "unknownComponents">;

export type IcsTodoObjectKeys = IcsTodoObjectKey[];

export const VTODO_TO_KEYS = {
  alarms: "ALARM",
  categories: "CATEGORIES",
  created: "CREATED",
  description: "DESCRIPTION",
  lastModified: "LAST-MODIFIED",
  location: "LOCATION",
  exceptionDates: "EXDATE",
  recurrenceDates: "RDATE",
  recurrenceRule: "RRULE",
  stamp: "DTSTAMP",
  start: "DTSTART",
  summary: "SUMMARY",
  uid: "UID",
  url: "URL",
  duration: "DURATION",
  geo: "GEO",
  class: "CLASS",
  organizer: "ORGANIZER",
  priority: "PRIORITY",
  sequence: "SEQUENCE",
  status: "STATUS",
  attachments: "ATTACH",
  recurrenceId: "RECURRENCE-ID",
  attendees: "ATTENDEE",
  comments: "COMMENT",
  contacts: "CONTACT",
  relatedTo: "RELATED-TO",
  requestStatuses: "REQUEST-STATUS",
  color: "COLOR",
  images: "IMAGE",
  conferences: "CONFERENCE",
  resources: "RESOURCES",
  completed: "COMPLETED",
  due: "DUE",
  percentComplete: "PERCENT-COMPLETE",
} as const satisfies Record<IcsTodoObjectKey, string>;

export const VTODO_TO_OBJECT_KEYS = invertKeys(VTODO_TO_KEYS);

export type IcsTodoKey = keyof typeof VTODO_TO_OBJECT_KEYS;
export type IcsTodoKeys = IcsTodoKey[];

export const VTODO_KEYS = keysFromObject(VTODO_TO_OBJECT_KEYS);

export const VTODO_OBJECT_KEYS = keysFromObject(VTODO_TO_KEYS);
