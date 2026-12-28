import {
  getUtcDateFromLocal,
  type IcsAttachment,
  type IcsAttendee,
  type IcsCategories,
  type IcsDateObject,
  type IcsDuration,
  type IcsGeo,
  type IcsOrganizer,
  type IcsProperty,
  type IcsRecurrenceId,
  type IcsRecurrenceRule,
  type IcsText,
  type IcsTimezone,
  type IcsTrigger,
  mailtoUri,
} from "ts-ics";

import type {
  V2IcsAttachment,
  V2IcsAttendee,
  V2IcsDateObject,
  V2IcsDuration,
  V2IcsOrganizer,
  V2IcsRecurrenceId,
  V2IcsRecurrenceRule,
  V2IcsTrigger,
} from "./v2";

export type MigrateOptions = {
  /**
   * The VTIMEZONEs (already migrated to v3) that a `TZID` of a date may refer to. `migrateCalendarToV3`
   * passes the calendar's own timezones. IANA timezone names are resolved without them.
   */
  timezones?: IcsTimezone[];
};

/** Whether a v2 value counts as set. The v2 generator skipped `undefined` and `null`. */
export const isSet = <T>(value: T | null | undefined): value is T =>
  value !== undefined && value !== null;

/**
 * Whether a v2 string that v3 parses into another type (GEO, PRIORITY) has content. v2 wrote an
 * empty string as an empty line (`PRIORITY:`) and parsed it back as `""`; v3 omits empty values.
 */
export const hasContent = (value: string | null | undefined): value is string =>
  isSet(value) && value.trim() !== "";

export const migrateProperty = <T>(value: T): IcsProperty<T> => ({ value });

export const migrateText = (value: string, altRep?: string): IcsText => ({
  value,
  ...(isSet(altRep) && { altRep }),
});

export const migrateDuration = (duration: V2IcsDuration): IcsDuration => ({
  ...duration,
});

/**
 * A DATE-TIME with `local`: v2 writes the wall clock `local.date` with its `TZID`, v3 derives the
 * wall clock from the instant `date`. The instant is therefore taken from `local.date` in
 * `local.timezone`, as the v2 parser did. A `TZID` that resolves to neither a VTIMEZONE nor an
 * IANA timezone keeps `date`, which v2 wrote in UTC.
 */
export const migrateDate = (
  dateObject: V2IcsDateObject,
  options?: MigrateOptions,
): IcsDateObject => {
  const type = dateObject.type;
  const local = dateObject.local;

  if (type === "DATE" || !local)
    return { date: dateObject.date, ...(type && { type }) };

  const date =
    getUtcDateFromLocal(local.date, local.timezone, options?.timezones) ??
    dateObject.date;

  return { date, ...(type && { type }), timezone: local.timezone };
};

/**
 * A date that v2 always wrote in UTC from `date`, ignoring `local`: DTSTAMP and an absolute TRIGGER.
 * v3 writes these in UTC too; the `TZID` is kept but does not change what is written.
 */
export const migrateUtcDate = (dateObject: V2IcsDateObject): IcsDateObject => ({
  date: dateObject.date,
  ...(dateObject.type && { type: dateObject.type }),
  ...(dateObject.type !== "DATE" &&
    dateObject.local && { timezone: dateObject.local.timezone }),
});

/**
 * UNTIL: v2 wrote a DATE-TIME UNTIL in UTC from `local.date` if set, otherwise from `date`. v3
 * writes it in UTC from `date`, so the written value is kept.
 */
const migrateUntil = (dateObject: V2IcsDateObject): IcsDateObject =>
  dateObject.type === "DATE"
    ? { date: dateObject.date, type: "DATE" }
    : {
        date: dateObject.local?.date ?? dateObject.date,
        ...(dateObject.type && { type: dateObject.type }),
      };

export const migrateRecurrenceRule = (
  rule: V2IcsRecurrenceRule,
): IcsRecurrenceRule => {
  const { until, ...rest } = rule;

  return { ...rest, ...(isSet(until) && { until: migrateUntil(until) }) };
};

export const migrateRecurrenceId = (
  recurrenceId: V2IcsRecurrenceId,
  options?: MigrateOptions,
): IcsRecurrenceId => ({
  value: migrateDate(recurrenceId.value, options),
  ...(isSet(recurrenceId.range) && { range: recurrenceId.range }),
});

export const migrateTrigger = (trigger: V2IcsTrigger): IcsTrigger =>
  trigger.type === "absolute"
    ? {
        type: "absolute",
        value: migrateUtcDate(trigger.value),
        ...(isSet(trigger.options) && { options: { ...trigger.options } }),
      }
    : {
        type: "relative",
        value: migrateDuration(trigger.value),
        ...(isSet(trigger.options) && { options: { ...trigger.options } }),
      };

export const migrateAttachment = (
  attachment: V2IcsAttachment,
): IcsAttachment =>
  attachment.type === "uri"
    ? {
        type: "uri",
        url: attachment.url,
        ...(isSet(attachment.formatType) && {
          formatType: attachment.formatType,
        }),
      }
    : {
        type: "binary",
        binary: attachment.binary,
        ...(isSet(attachment.encoding) && { encoding: attachment.encoding }),
        ...(isSet(attachment.value) && { value: attachment.value }),
      };

/** v2 ATTACH was a single URI string. */
export const migrateAttach = (attach: string): IcsAttachment[] => [
  { type: "uri", url: attach },
];

/**
 * v2 stored CAL-ADDRESSes as email addresses and always wrote them with `MAILTO:`. v3 keeps the
 * complete URI; a value that already has a scheme is kept unchanged.
 */
export const migrateAttendee = (attendee: V2IcsAttendee): IcsAttendee => ({
  uri: mailtoUri(attendee.email),
  ...(isSet(attendee.name) && { name: attendee.name }),
  ...(isSet(attendee.member) && { member: [mailtoUri(attendee.member)] }),
  ...(isSet(attendee.delegatedFrom) && {
    delegatedFrom: [mailtoUri(attendee.delegatedFrom)],
  }),
  ...(isSet(attendee.role) && { role: attendee.role }),
  ...(isSet(attendee.partstat) && { partstat: attendee.partstat }),
  ...(isSet(attendee.dir) && { dir: attendee.dir }),
  ...(isSet(attendee.sentBy) && { sentBy: mailtoUri(attendee.sentBy) }),
  ...(isSet(attendee.rsvp) && { rsvp: attendee.rsvp }),
  ...(isSet(attendee.cutype) && { cutype: attendee.cutype }),
});

export const migrateOrganizer = (organizer: V2IcsOrganizer): IcsOrganizer => ({
  uri: mailtoUri(organizer.email),
  ...(isSet(organizer.name) && { name: organizer.name }),
  ...(isSet(organizer.dir) && { dir: organizer.dir }),
  ...(isSet(organizer.sentBy) && { sentBy: mailtoUri(organizer.sentBy) }),
});

/** v2 wrote all categories as one CATEGORIES line. */
export const migrateCategories = (categories: string[]): IcsCategories[] => [
  { value: [...categories] },
];

const FLOAT_REGEX = /^[+-]?(\d+(\.\d*)?|\.\d+)$/;

/** GEO `"lat;lon"` (RFC 5545 §3.8.1.6). Throws if it is not two numbers. */
export const migrateGeo = (geo: string): IcsProperty<IcsGeo> => {
  const parts = geo.split(";").map((part) => part.trim());

  if (parts.length !== 2 || !parts.every((part) => FLOAT_REGEX.test(part)))
    throw new Error(
      `Cannot migrate GEO "${geo}": expected "latitude;longitude" (RFC 5545 §3.8.1.6).`,
    );

  return { value: { lat: Number(parts[0]), lon: Number(parts[1]) } };
};

const INTEGER_REGEX = /^[+-]?\d+$/;

/** PRIORITY as INTEGER (RFC 5545 §3.8.1.9). Throws if it is not an integer. */
export const migratePriority = (priority: string): IcsProperty<number> => {
  const value = priority.trim();

  if (!INTEGER_REGEX.test(value))
    throw new Error(
      `Cannot migrate PRIORITY "${priority}": expected an integer (RFC 5545 §3.8.1.9).`,
    );

  return { value: Number(value) };
};
