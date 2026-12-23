import {
  VCALENDAR_NAME_FALLBACK_KEY,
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
import { resolveIcsComponent } from "../utils/componentTree";
import { convertIcsText } from "../values/text";
import { convertIcsCategories } from "../values/categories";
import { convertIcsTimeStamp } from "../values/timeStamp";
import { convertIcsDuration } from "../values/duration";
import { convertIcsImage } from "../values/image";
import { getIcsOtherParameters } from "../utils/otherParameters";

const NAME_KEY = VCALENDAR_TO_OBJECT_KEYS.NAME;

const objectKeyMap = {
  ...VCALENDAR_TO_OBJECT_KEYS,
  [VCALENDAR_NAME_FALLBACK_KEY]: NAME_KEY,
};

export const convertIcsCalendar = <T extends NonStandardValuesGeneric>(
  ...args: Parameters<ConvertCalendar<T>>
): ReturnType<ConvertCalendar<T>> => {
  const [schema, input, options] = args;

  const component = resolveIcsComponent(input, VCALENDAR_OBJECT_KEY);

  // NAME wins over X-WR-CALNAME, which is only read as a fallback (RFC 7986 §5.1).
  const hasName = component.properties.some(
    ({ property }) => property === "NAME"
  );

  return _convertIcsComponent(
    schema,
    hasName
      ? {
          ...component,
          properties: component.properties.filter(
            ({ property }) => property !== VCALENDAR_NAME_FALLBACK_KEY
          ),
        }
      : component,
    {
      icsComponent: VCALENDAR_OBJECT_KEY,
      objectKeyMap,
      convertValues: {
        version: ({ line }) =>
          convertIcsProperty(line, line.value as IcsCalendarVersion),
        // LAST-MODIFIED is a UTC DATE-TIME (RFC 7986 §5.4).
        lastModified: ({ line }) =>
          convertIcsTimeStamp(undefined, line, {
            onUnknownTimezone: options?.onUnknownTimezone,
          }),
        // REFRESH-INTERVAL requires `VALUE=DURATION` (RFC 7986 §5.7).
        refreshInterval: ({ line }) => ({
          ...convertIcsDuration(undefined, line),
          ...getIcsOtherParameters(line.options, ["VALUE"]),
        }),
      },
      convertArrayValues: {
        // NAME, DESCRIPTION, CATEGORIES and IMAGE may occur more than once (RFC 7986 §5.1, §5.2, §5.6, §5.10).
        names: ({ line }) => convertIcsText(undefined, line),
        descriptions: ({ line }) => convertIcsText(undefined, line),
        categories: ({ line }) => convertIcsCategories(line),
        images: ({ line }) => convertIcsImage(line),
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
    }
  );
};
