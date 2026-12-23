import { zIcsProperty } from "../values/property";
import * as z from "zod";
import { zIcsUnknownComponentValuesShape } from "../values/unknown";
import {
  calendarMethods,
  calendarScales,
  calendarVersions,
  convertIcsCalendar,
  type ParseCalendar,
  type IcsCalendar,
  type NonStandardValuesGeneric,
} from "ts-ics";
import { zIcsTimezone } from "./timezone";
import { zIcsEvent } from "./event";
import { zIcsTodo } from "./todo";
import { zIcsJournal } from "./journal";
import { zIcsFreeBusy } from "./freebusy";

export const zIcsCalenderVersion = z.enum(calendarVersions);

export const zIcsCalendarMethod = z.union([
  z.enum(calendarMethods),
  z.string(),
]);

export const zIcsCalendarScale = z.union([z.enum(calendarScales), z.string()]);

export const zIcsCalendar: z.ZodType<
  // biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
  IcsCalendar<any>,
  // biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
  IcsCalendar<any>
> = z.object({
  version: zIcsProperty(zIcsCalenderVersion),
  prodId: zIcsProperty(z.string()),
  calendarScale: zIcsProperty(zIcsCalendarScale).optional(),
  method: zIcsProperty(zIcsCalendarMethod).optional(),
  timezones: z.array(zIcsTimezone).optional(),
  events: z.array(zIcsEvent).optional(),
  todos: z.array(zIcsTodo).optional(),
  journals: z.array(zIcsJournal).optional(),
  freeBusy: z.array(zIcsFreeBusy).optional(),
  name: zIcsProperty(z.string()).optional(),
  nonStandard: z.record(z.string(), z.any()).optional(),
  ...zIcsUnknownComponentValuesShape,
});

export const parseIcsCalendar = <T extends NonStandardValuesGeneric>(
  ...props: Parameters<ParseCalendar<T>>
): ReturnType<ParseCalendar<T>> => convertIcsCalendar(zIcsCalendar, ...props);
