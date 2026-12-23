import {
  VCALENDAR_OBJECT_KEY,
  VCALENDAR_TO_OBJECT_KEYS,
  VEVENT_OBJECT_KEY,
  VFREEBUSY_OBJECT_KEY,
  VJOURNAL_OBJECT_KEY,
  VTIMEZONE_OBJECT_KEY,
  VTODO_OBJECT_KEY,
} from "@/constants/keys";
import type { ConvertCalendar, IcsCalendarVersion } from "@/types";

import { convertIcsEvent } from "../components/event";
import { convertIcsTimezone } from "../components/timezone";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { convertIcsTodo } from "../components/todo";
import { convertIcsJournal } from "../components/journal";
import { convertIcsFreeBusy } from "../components/freebusy";
import { _convertIcsComponent } from "./_component";
import { convertIcsProperty } from "../values/property";

export const convertIcsCalendar = <T extends NonStandardValuesGeneric>(
  ...args: Parameters<ConvertCalendar<T>>
): ReturnType<ConvertCalendar<T>> => {
  const [schema, input, options] = args;

  return _convertIcsComponent(schema, input, {
    icsComponent: VCALENDAR_OBJECT_KEY,
    objectKeyMap: VCALENDAR_TO_OBJECT_KEYS,
    convertValues: {
      version: ({ line }) =>
        convertIcsProperty(line, line.value as IcsCalendarVersion),
    },
    childComponents: {
      timezones: {
        icsComponent: VTIMEZONE_OBJECT_KEY,
        convert: (timezoneComponent) =>
          convertIcsTimezone(undefined, timezoneComponent, {
            nonStandard: options?.nonStandard,
          }),
      },
      events: {
        icsComponent: VEVENT_OBJECT_KEY,
        convert: (eventComponent, { data }) =>
          convertIcsEvent(undefined, eventComponent, {
            nonStandard: options?.nonStandard,
            timezones: data.timezones,
            onUnknownTimezone: options?.onUnknownTimezone,
          }),
      },
      todos: {
        icsComponent: VTODO_OBJECT_KEY,
        convert: (todoComponent, { data }) =>
          convertIcsTodo(undefined, todoComponent, {
            nonStandard: options?.nonStandard,
            timezones: data.timezones,
            onUnknownTimezone: options?.onUnknownTimezone,
          }),
      },
      journals: {
        icsComponent: VJOURNAL_OBJECT_KEY,
        convert: (journalComponent, { data }) =>
          convertIcsJournal(undefined, journalComponent, {
            nonStandard: options?.nonStandard,
            timezones: data.timezones,
            onUnknownTimezone: options?.onUnknownTimezone,
          }),
      },
      freeBusy: {
        icsComponent: VFREEBUSY_OBJECT_KEY,
        convert: (freeBusyComponent, { data }) =>
          convertIcsFreeBusy(undefined, freeBusyComponent, {
            nonStandard: options?.nonStandard,
            timezones: data.timezones,
            onUnknownTimezone: options?.onUnknownTimezone,
          }),
      },
    },
    nonStandard: options?.nonStandard,
  });
};
