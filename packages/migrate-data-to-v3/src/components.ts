import {
  type IcsAlarm,
  type IcsCalendar,
  type IcsEvent,
  type IcsFreeBusy,
  type IcsJournal,
  type IcsTimezone,
  type IcsTimezoneProp,
  type IcsTodo,
  type NonStandardValuesGeneric,
  timeZoneOffsetToMilliseconds,
} from "ts-ics";

import type {
  V2IcsAlarm,
  V2IcsCalendar,
  V2IcsDateObject,
  V2IcsDuration,
  V2IcsEvent,
  V2IcsFreeBusy,
  V2IcsJournal,
  V2IcsTimezone,
  V2IcsTimezoneProp,
  V2IcsTodo,
} from "./v2";
import {
  hasContent,
  isSet,
  type MigrateOptions,
  migrateAttach,
  migrateAttachment,
  migrateAttendee,
  migrateCategories,
  migrateDate,
  migrateDuration,
  migrateGeo,
  migrateOrganizer,
  migratePriority,
  migrateProperty,
  migrateRecurrenceId,
  migrateRecurrenceRule,
  migrateText,
  migrateTrigger,
  migrateUtcDate,
} from "./values";

/**
 * Migrates a v2 VALARM. ACTION is required in v3; a missing ACTION becomes `DISPLAY`, the default
 * of the v2 `zIcsAlarm` schema. ACTION values are upper-cased, as they are case-insensitive.
 *
 * The alarm is not completed: if it lacks a property its ACTION requires (e.g. DESCRIPTION for
 * DISPLAY, RFC 5545 §3.6.6), it is migrated as it is and fails `zIcsAlarm` of `@ts-ics/schema-zod`.
 */
export const migrateAlarmToV3 = <
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
>(
  alarm: V2IcsAlarm<TNonStandardValues>,
): IcsAlarm<TNonStandardValues> =>
  ({
    action: migrateProperty((alarm.action ?? "DISPLAY").toUpperCase()),
    trigger: migrateTrigger(alarm.trigger),
    ...(isSet(alarm.description) && {
      description: migrateText(alarm.description),
    }),
    ...(isSet(alarm.summary) && { summary: migrateText(alarm.summary) }),
    ...(isSet(alarm.attendees) && {
      attendees: alarm.attendees.map(migrateAttendee),
    }),
    ...(isSet(alarm.attachments) && {
      attachments: alarm.attachments.map(migrateAttachment),
    }),
    ...(isSet(alarm.duration) && { duration: migrateDuration(alarm.duration) }),
    ...(isSet(alarm.repeat) && { repeat: migrateProperty(alarm.repeat) }),
    ...(isSet(alarm.nonStandard) && { nonStandard: alarm.nonStandard }),
  }) as IcsAlarm<TNonStandardValues>;

const migrateDates = (
  dates: V2IcsDateObject[] | undefined,
  options?: MigrateOptions,
) => dates?.map((date) => migrateDate(date, options));

export const migrateEventToV3 = <
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
>(
  event: V2IcsEvent<TNonStandardValues>,
  options?: MigrateOptions,
): IcsEvent<TNonStandardValues> =>
  ({
    uid: migrateProperty(event.uid),
    stamp: migrateUtcDate(event.stamp),
    start: migrateDate(event.start, options),
    ...(isSet(event.end) && { end: migrateDate(event.end, options) }),
    ...(isSet(event.duration) && { duration: migrateDuration(event.duration) }),
    ...(isSet(event.summary) && { summary: migrateText(event.summary) }),
    ...(isSet(event.created) && {
      created: migrateDate(event.created, options),
    }),
    ...(isSet(event.lastModified) && {
      lastModified: migrateDate(event.lastModified, options),
    }),
    ...(isSet(event.location) && { location: migrateText(event.location) }),
    // v2 only wrote ALTREP together with a DESCRIPTION.
    ...(isSet(event.description) && {
      description: migrateText(
        event.description,
        event.descriptionAltRep ?? undefined,
      ),
    }),
    ...(isSet(event.categories) && {
      categories: migrateCategories(event.categories),
    }),
    ...(isSet(event.exceptionDates) && {
      exceptionDates: migrateDates(event.exceptionDates, options),
    }),
    ...(isSet(event.recurrenceRule) && {
      recurrenceRule: migrateRecurrenceRule(event.recurrenceRule),
    }),
    ...(isSet(event.alarms) && {
      alarms: event.alarms.map((alarm) =>
        migrateAlarmToV3<TNonStandardValues>(alarm),
      ),
    }),
    ...(isSet(event.timeTransparent) && {
      timeTransparent: migrateProperty(event.timeTransparent),
    }),
    ...(isSet(event.url) && { url: migrateProperty(event.url) }),
    ...(hasContent(event.geo) && { geo: migrateGeo(event.geo) }),
    ...(isSet(event.class) && { class: migrateProperty(event.class) }),
    ...(isSet(event.organizer) && {
      organizer: migrateOrganizer(event.organizer),
    }),
    ...(hasContent(event.priority) && { priority: migratePriority(event.priority) }),
    ...(isSet(event.sequence) && { sequence: migrateProperty(event.sequence) }),
    ...(isSet(event.status) && { status: migrateProperty(event.status) }),
    ...(isSet(event.attach) && { attachments: migrateAttach(event.attach) }),
    ...(isSet(event.recurrenceId) && {
      recurrenceId: migrateRecurrenceId(event.recurrenceId, options),
    }),
    ...(isSet(event.attendees) && {
      attendees: event.attendees.map(migrateAttendee),
    }),
    ...(isSet(event.comment) && { comments: [migrateText(event.comment)] }),
    ...(isSet(event.nonStandard) && { nonStandard: event.nonStandard }),
  }) as IcsEvent<TNonStandardValues>;

export const migrateTodoToV3 = <
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
>(
  todo: V2IcsTodo<TNonStandardValues>,
  options?: MigrateOptions,
): IcsTodo<TNonStandardValues> =>
  ({
    uid: migrateProperty(todo.uid),
    stamp: migrateUtcDate(todo.stamp),
    ...(isSet(todo.start) && { start: migrateDate(todo.start, options) }),
    ...(isSet(todo.due) && { due: migrateDate(todo.due, options) }),
    ...(isSet(todo.duration) && { duration: migrateDuration(todo.duration) }),
    ...(isSet(todo.class) && { class: migrateProperty(todo.class) }),
    ...(isSet(todo.completed) && {
      completed: migrateDate(todo.completed, options),
    }),
    ...(isSet(todo.created) && { created: migrateDate(todo.created, options) }),
    ...(isSet(todo.description) && {
      description: migrateText(todo.description),
    }),
    ...(hasContent(todo.geo) && { geo: migrateGeo(todo.geo) }),
    ...(isSet(todo.lastModified) && {
      lastModified: migrateDate(todo.lastModified, options),
    }),
    ...(isSet(todo.location) && { location: migrateText(todo.location) }),
    ...(isSet(todo.organizer) && {
      organizer: migrateOrganizer(todo.organizer),
    }),
    ...(isSet(todo.percentComplete) && {
      percentComplete: migrateProperty(todo.percentComplete),
    }),
    ...(hasContent(todo.priority) && { priority: migratePriority(todo.priority) }),
    ...(isSet(todo.recurrenceId) && {
      recurrenceId: migrateRecurrenceId(todo.recurrenceId, options),
    }),
    ...(isSet(todo.sequence) && { sequence: migrateProperty(todo.sequence) }),
    ...(isSet(todo.status) && { status: migrateProperty(todo.status) }),
    ...(isSet(todo.summary) && { summary: migrateText(todo.summary) }),
    ...(isSet(todo.url) && { url: migrateProperty(todo.url) }),
    ...(isSet(todo.recurrenceRule) && {
      recurrenceRule: migrateRecurrenceRule(todo.recurrenceRule),
    }),
    ...(isSet(todo.attach) && { attachments: migrateAttach(todo.attach) }),
    ...(isSet(todo.attendees) && {
      attendees: todo.attendees.map(migrateAttendee),
    }),
    ...(isSet(todo.categories) && {
      categories: migrateCategories(todo.categories),
    }),
    ...(isSet(todo.comment) && { comments: [migrateText(todo.comment)] }),
    ...(isSet(todo.exceptionDates) && {
      exceptionDates: migrateDates(todo.exceptionDates, options),
    }),
    ...(isSet(todo.nonStandard) && { nonStandard: todo.nonStandard }),
  }) as IcsTodo<TNonStandardValues>;

export const migrateJournalToV3 = <
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
>(
  journal: V2IcsJournal<TNonStandardValues>,
  options?: MigrateOptions,
): IcsJournal<TNonStandardValues> => ({
  uid: migrateProperty(journal.uid),
  stamp: migrateUtcDate(journal.stamp),
  ...(isSet(journal.class) && { class: migrateProperty(journal.class) }),
  ...(isSet(journal.created) && {
    created: migrateDate(journal.created, options),
  }),
  ...(isSet(journal.start) && { start: migrateDate(journal.start, options) }),
  ...(isSet(journal.lastModified) && {
    lastModified: migrateDate(journal.lastModified, options),
  }),
  ...(isSet(journal.organizer) && {
    organizer: migrateOrganizer(journal.organizer),
  }),
  ...(isSet(journal.recurrenceId) && {
    recurrenceId: migrateRecurrenceId(journal.recurrenceId, options),
  }),
  ...(isSet(journal.sequence) && {
    sequence: migrateProperty(journal.sequence),
  }),
  ...(isSet(journal.status) && { status: migrateProperty(journal.status) }),
  ...(isSet(journal.summary) && { summary: migrateText(journal.summary) }),
  ...(isSet(journal.url) && { url: migrateProperty(journal.url) }),
  ...(isSet(journal.recurrenceRule) && {
    recurrenceRule: migrateRecurrenceRule(journal.recurrenceRule),
  }),
  ...(isSet(journal.attach) && { attachments: migrateAttach(journal.attach) }),
  ...(isSet(journal.attendees) && {
    attendees: journal.attendees.map(migrateAttendee),
  }),
  ...(isSet(journal.categories) && {
    categories: migrateCategories(journal.categories),
  }),
  ...(isSet(journal.comment) && { comments: [migrateText(journal.comment)] }),
  ...(isSet(journal.description) && {
    descriptions: [migrateText(journal.description)],
  }),
  ...(hasContent(journal.geo) && { geo: migrateGeo(journal.geo) }),
  ...(isSet(journal.exceptionDates) && {
    exceptionDates: migrateDates(journal.exceptionDates, options),
  }),
  ...(isSet(journal.nonStandard) && { nonStandard: journal.nonStandard }),
});

export const migrateFreeBusyToV3 = <
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
>(
  freeBusy: V2IcsFreeBusy<TNonStandardValues>,
  options?: MigrateOptions,
): IcsFreeBusy<TNonStandardValues> => ({
  uid: migrateProperty(freeBusy.uid),
  stamp: migrateUtcDate(freeBusy.stamp),
  ...(isSet(freeBusy.start) && { start: migrateDate(freeBusy.start, options) }),
  ...(isSet(freeBusy.end) && { end: migrateDate(freeBusy.end, options) }),
  ...(isSet(freeBusy.organizer) && {
    organizer: migrateOrganizer(freeBusy.organizer),
  }),
  ...(isSet(freeBusy.url) && { url: migrateProperty(freeBusy.url) }),
  ...(isSet(freeBusy.attendees) && {
    attendees: freeBusy.attendees.map(migrateAttendee),
  }),
  ...(isSet(freeBusy.freeBusy) && {
    freeBusy: freeBusy.freeBusy.map((time) => ({
      ...(isSet(time.type) && { type: time.type }),
      // v2 wrote DURATION only without an end.
      values: time.values.map(({ start, end, duration }) =>
        isSet(end)
          ? { start, end }
          : { start, duration: migrateDuration(duration as V2IcsDuration) },
      ),
    })),
  }),
  ...(isSet(freeBusy.comment) && { comments: [migrateText(freeBusy.comment)] }),
  ...(isSet(freeBusy.nonStandard) && { nonStandard: freeBusy.nonStandard }),
});

/**
 * Migrates a STANDARD or DAYLIGHT sub-component. v2 wrote the wall clock of DTSTART in TZOFFSETTO,
 * v3 writes it in TZOFFSETFROM (RFC 5545 §3.6.5), so `start` is moved by the difference to keep the
 * written wall clock.
 */
export const migrateTimezonePropToV3 = <
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
>(
  timezoneProp: V2IcsTimezoneProp<TNonStandardValues>,
): IcsTimezoneProp<TNonStandardValues> => {
  const offsetFromMs = timeZoneOffsetToMilliseconds(timezoneProp.offsetFrom);
  const offsetToMs = timeZoneOffsetToMilliseconds(timezoneProp.offsetTo);

  return {
    type: timezoneProp.type,
    start: migrateProperty(
      new Date(timezoneProp.start.getTime() + offsetToMs - offsetFromMs),
    ),
    offsetTo: migrateProperty(timezoneProp.offsetTo),
    offsetFrom: migrateProperty(timezoneProp.offsetFrom),
    ...(isSet(timezoneProp.recurrenceRule) && {
      recurrenceRule: migrateRecurrenceRule(timezoneProp.recurrenceRule),
    }),
    ...(isSet(timezoneProp.comment) && {
      comments: [migrateText(timezoneProp.comment)],
    }),
    ...(isSet(timezoneProp.recurrenceDate) && {
      recurrenceDates: [
        migrateProperty(
          migrateTimezonePropRecurrenceDate(
            timezoneProp.recurrenceDate,
            offsetFromMs,
          ),
        ),
      ],
    }),
    ...(isSet(timezoneProp.name) && {
      names: [migrateProperty(timezoneProp.name)],
    }),
    ...(isSet(timezoneProp.nonStandard) && {
      nonStandard: timezoneProp.nonStandard,
    }),
  };
};

/**
 * v2 wrote RDATE of a timezone sub-component like any date: a DATE, the wall clock `local.date`
 * with its `TZID`, or `date` in UTC. v3 writes the onset as a wall clock in TZOFFSETFROM. A wall
 * clock is kept as it is; a UTC value keeps its instant.
 */
const migrateTimezonePropRecurrenceDate = (
  dateObject: V2IcsDateObject,
  offsetFromMs: number,
): Date => {
  const wallClock =
    dateObject.type === "DATE" ? dateObject.date : dateObject.local?.date;

  return wallClock
    ? new Date(wallClock.getTime() - offsetFromMs)
    : dateObject.date;
};

export const migrateTimezoneToV3 = <
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
>(
  timezone: V2IcsTimezone<TNonStandardValues>,
): IcsTimezone<TNonStandardValues> => ({
  id: migrateProperty(timezone.id),
  // v2 wrote LAST-MODIFIED in UTC.
  ...(isSet(timezone.lastModified) && {
    lastModified: { date: timezone.lastModified },
  }),
  ...(isSet(timezone.url) && { url: migrateProperty(timezone.url) }),
  props: timezone.props.map((prop) =>
    migrateTimezonePropToV3<TNonStandardValues>(prop),
  ),
  ...(isSet(timezone.nonStandard) && { nonStandard: timezone.nonStandard }),
});

/**
 * Migrates a whole v2 calendar to v3. The dates of its components are resolved against its own
 * timezones.
 */
export const migrateCalendarToV3 = <
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
>(
  calendar: V2IcsCalendar<TNonStandardValues>,
): IcsCalendar<TNonStandardValues> => {
  const timezones = calendar.timezones?.map((timezone) =>
    migrateTimezoneToV3<TNonStandardValues>(timezone),
  );

  const options: MigrateOptions = { timezones };

  return {
    version: migrateProperty(calendar.version),
    prodId: migrateProperty(calendar.prodId),
    ...(isSet(calendar.method) && { method: migrateProperty(calendar.method) }),
    // v2 wrote the name as X-WR-CALNAME; v3 writes NAME (RFC 7986 §5.1) and X-WR-CALNAME.
    ...(isSet(calendar.name) && { names: [migrateText(calendar.name)] }),
    ...(isSet(timezones) && { timezones }),
    ...(isSet(calendar.events) && {
      events: calendar.events.map((event) =>
        migrateEventToV3<TNonStandardValues>(event, options),
      ),
    }),
    ...(isSet(calendar.todos) && {
      todos: calendar.todos.map((todo) =>
        migrateTodoToV3<TNonStandardValues>(todo, options),
      ),
    }),
    ...(isSet(calendar.journals) && {
      journals: calendar.journals.map((journal) =>
        migrateJournalToV3<TNonStandardValues>(journal, options),
      ),
    }),
    ...(isSet(calendar.freeBusy) && {
      freeBusy: calendar.freeBusy.map((freeBusy) =>
        migrateFreeBusyToV3<TNonStandardValues>(freeBusy, options),
      ),
    }),
    ...(isSet(calendar.nonStandard) && { nonStandard: calendar.nonStandard }),
  };
};
