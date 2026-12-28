import type {
  V2IcsCalendar,
  V2IcsEvent,
  V2IcsFreeBusy,
  V2IcsJournal,
  V2IcsTimezone,
  V2IcsTodo,
} from "../src";

/**
 * v2 data to migrate: the objects of the v2 generate test suite (ts-ics@2.4.10,
 * `packages/ts-ics/tests/generate`), plus objects that set every v2 field.
 */

const utcDate = new Date("2025-02-20T00:00:00Z");
// v2 test suites used `new Date(2025, …)`; a fixed instant keeps the tests independent of TZ.
const date = new Date("2025-03-13T00:00:00Z");

/** 2025-03-13 09:30 in Europe/Berlin (+0100), in the v2 shape: `date` the instant, `local.date` the wall clock. */
const berlinDate = {
  date: new Date("2025-03-13T08:30:00Z"),
  local: {
    date: new Date("2025-03-13T09:30:00Z"),
    timezone: "Europe/Berlin",
    tzoffset: "+0100",
  },
};

/** 2025-07-01 10:00 in the calendar's own VTIMEZONE `Custom/Zone` (+0200 in summer). */
const customZoneDate = {
  date: new Date("2025-07-01T08:00:00Z"),
  local: {
    date: new Date("2025-07-01T10:00:00Z"),
    timezone: "Custom/Zone",
    tzoffset: "+0200",
  },
};

const attendees = [
  {
    email: "jane@example.com",
    name: "Jane",
    member: "group@example.com",
    delegatedFrom: "boss@example.com",
    role: "REQ-PARTICIPANT",
    partstat: "ACCEPTED" as const,
    dir: "ldap://example.com/jane",
    sentBy: "assistant@example.com",
    rsvp: true,
    cutype: "INDIVIDUAL",
  },
  { email: "john@example.com", rsvp: false },
];

const organizer = {
  email: "org@example.com",
  name: "Org",
  dir: "ldap://example.com/org",
  sentBy: "secretary@example.com",
};

const customTimezone: V2IcsTimezone = {
  id: "Custom/Zone",
  lastModified: new Date("2024-01-01T00:00:00Z"),
  url: "https://example.com/tz/custom",
  props: [
    {
      type: "STANDARD",
      // v2 shape: the wall clock 1970-10-25 03:00 written in TZOFFSETTO (+0100).
      start: new Date("1970-10-25T02:00:00Z"),
      offsetFrom: "+0200",
      offsetTo: "+0100",
      name: "CST",
      comment: "Standard time",
      recurrenceRule: {
        frequency: "YEARLY",
        byMonth: [9],
        byDay: [{ day: "SU", occurrence: -1 }],
      },
    },
    {
      type: "DAYLIGHT",
      start: new Date("1970-03-29T00:00:00Z"),
      offsetFrom: "+0100",
      offsetTo: "+0200",
      name: "CDT",
      recurrenceRule: {
        frequency: "YEARLY",
        byMonth: [2],
        byDay: [{ day: "SU", occurrence: -1 }],
      },
    },
  ],
};

const fullEvent: V2IcsEvent = {
  uid: "full-event",
  stamp: {
    date: utcDate,
    local: {
      date: new Date("2025-02-20T01:00:00Z"),
      timezone: "Europe/Berlin",
      tzoffset: "+0100",
    },
  },
  start: berlinDate,
  end: {
    date: new Date("2025-03-13T09:30:00Z"),
    local: {
      date: new Date("2025-03-13T10:30:00Z"),
      timezone: "Europe/Berlin",
      tzoffset: "+0100",
    },
  },
  summary: "Planning, with; special \\ characters\nand a line break",
  created: { date: utcDate },
  lastModified: berlinDate,
  location: "Room 1",
  description: "rich",
  descriptionAltRep: "data:text/html,%3Cb%3Erich%3C%2Fb%3E",
  categories: ["WORK", "MEETING"],
  exceptionDates: [
    {
      date: new Date("2025-03-20T08:30:00Z"),
      local: {
        date: new Date("2025-03-20T09:30:00Z"),
        timezone: "Europe/Berlin",
        tzoffset: "+0100",
      },
    },
    { date: new Date("2025-03-27T00:00:00Z"), type: "DATE" },
  ],
  recurrenceRule: {
    frequency: "WEEKLY",
    interval: 1,
    until: { date: new Date("2025-06-01T00:00:00Z") },
    byDay: [{ day: "TH" }, { day: "FR", occurrence: 2 }],
    byMonth: [0, 11],
    byHour: [9],
    byMinute: [30],
    bySecond: [0],
    byMonthday: [1, -1],
    byYearday: [100],
    byWeekNo: [10],
    bySetPos: [1],
    workweekStart: "MO",
  },
  alarms: [
    {
      action: "DISPLAY",
      description: "Reminder",
      trigger: {
        type: "relative",
        value: { before: true, minutes: 15 },
        options: { related: "START" },
      },
      duration: { minutes: 5 },
      repeat: 2,
    },
    {
      action: "EMAIL",
      description: "Mail body",
      summary: "Mail subject",
      // An absolute TRIGGER is tested on its own: v2 wrote it without VALUE=DATE-TIME (#268).
      trigger: { type: "relative", value: { before: true, days: 1 } },
      attendees: [{ email: "jane@example.com" }],
      attachments: [
        { type: "uri", url: "https://example.com/a.pdf", formatType: "application/pdf" },
      ],
    },
    {
      action: "AUDIO",
      trigger: { type: "relative", value: { hours: 1 } },
      attachments: [
        { type: "binary", binary: "AAAA", encoding: "BASE64", value: "BINARY" },
      ],
    },
  ],
  timeTransparent: "OPAQUE",
  url: "https://example.com/event",
  geo: "37.386013;-122.082932",
  class: "PUBLIC",
  organizer,
  priority: "5",
  sequence: 0,
  status: "CONFIRMED",
  attach: "https://example.com/agenda.pdf",
  recurrenceId: {
    value: {
      date: new Date("2025-03-13T08:30:00Z"),
      local: {
        date: new Date("2025-03-13T09:30:00Z"),
        timezone: "Europe/Berlin",
        tzoffset: "+0100",
      },
    },
    range: "THISANDFUTURE",
  },
  attendees,
  comment: "A comment",
};

const fullTodo: V2IcsTodo = {
  uid: "full-todo",
  stamp: { date: utcDate },
  start: berlinDate,
  duration: { days: 1, hours: 2 },
  class: "PRIVATE",
  completed: { date: utcDate },
  created: berlinDate,
  description: "Todo description",
  geo: "-33.5;151",
  lastModified: { date: utcDate },
  location: "Desk",
  organizer,
  percentComplete: 25,
  priority: "1",
  recurrenceId: { value: { date: utcDate } },
  sequence: 3,
  status: "IN-PROGRESS",
  summary: "Todo",
  url: "https://example.com/todo",
  recurrenceRule: { frequency: "DAILY", count: 3 },
  attach: "https://example.com/todo.txt",
  attendees,
  categories: ["HOME"],
  comment: "Todo comment",
  exceptionDates: [{ date: new Date("2025-03-14T08:30:00Z") }],
};

const fullJournal: V2IcsJournal = {
  uid: "full-journal",
  stamp: { date: utcDate },
  class: "CONFIDENTIAL",
  created: { date: utcDate },
  start: { date: new Date("2025-03-13T00:00:00Z"), type: "DATE" },
  lastModified: berlinDate,
  organizer,
  recurrenceId: { value: { date: utcDate }, range: "THISANDFUTURE" },
  sequence: 1,
  status: "FINAL",
  summary: "Journal",
  url: "https://example.com/journal",
  recurrenceRule: {
    frequency: "MONTHLY",
    until: { date: new Date("2025-12-31T00:00:00Z"), type: "DATE" },
  },
  attach: "https://example.com/journal.txt",
  attendees,
  categories: ["NOTES"],
  comment: "Journal comment",
  description: "Journal description",
  geo: "0;0",
  exceptionDates: [berlinDate],
};

const fullFreeBusy: V2IcsFreeBusy = {
  uid: "full-freebusy",
  stamp: { date: utcDate },
  start: berlinDate,
  end: { date: new Date("2025-03-14T00:00:00Z") },
  organizer,
  url: "https://example.com/freebusy",
  attendees,
  freeBusy: [
    {
      type: "BUSY",
      values: [
        {
          start: new Date("2025-03-13T09:00:00Z"),
          end: new Date("2025-03-13T10:00:00Z"),
        },
        { start: new Date("2025-03-13T12:00:00Z"), duration: { hours: 1 } },
      ],
    },
    { values: [{ start: new Date("2025-03-13T14:00:00Z"), duration: { minutes: 30 } }] },
  ],
  comment: "FreeBusy comment",
};

export type Fixture = { name: string; calendar: V2IcsCalendar };

const calendar = (rest: Omit<V2IcsCalendar, "prodId" | "version">): V2IcsCalendar => ({
  prodId: "-//ts-ics//migrate//EN",
  version: "2.0",
  ...rest,
});

export const fixtures: Fixture[] = [
  // From the v2 generate test suite.
  {
    name: "long description (gh#141)",
    calendar: calendar({
      events: [
        {
          start: { date },
          stamp: { date },
          end: { date },
          summary: "Title",
          uid: "1",
          description: "W".repeat(180),
        },
      ],
    }),
  },
  {
    name: "RECURRENCE-ID with RANGE (gh#159)",
    calendar: calendar({
      events: [
        {
          stamp: { date: utcDate },
          start: { date: utcDate },
          summary: "123",
          uid: "123",
          recurrenceId: { value: { date: utcDate }, range: "THISANDFUTURE" },
          duration: { days: 2 },
        },
      ],
      todos: [
        {
          stamp: { date: utcDate },
          start: { date: utcDate },
          summary: "123",
          uid: "123",
          recurrenceId: { value: { date: utcDate }, range: "THISANDFUTURE" },
          duration: { days: 2 },
        },
      ],
      journals: [
        {
          stamp: { date: utcDate },
          start: { date: utcDate },
          summary: "123",
          uid: "123",
          recurrenceId: { value: { date: utcDate }, range: "THISANDFUTURE" },
        },
      ],
    }),
  },
  {
    name: "DTSTAMP with local date is written in UTC",
    calendar: calendar({
      events: [
        {
          stamp: {
            date: utcDate,
            local: {
              date: new Date("2025-02-20T12:00:00+0200"),
              timezone: "Europe/Berlin",
              tzoffset: "+0200",
            },
          },
          start: { date: utcDate },
          summary: "123",
          uid: "123",
          duration: { days: 2 },
        },
      ],
    }),
  },
  {
    name: "SEQUENCE 0 and PERCENT-COMPLETE (gh#174)",
    calendar: calendar({
      events: [
        {
          stamp: { date: utcDate },
          start: { date: utcDate },
          summary: "123",
          uid: "123",
          duration: { days: 2 },
          sequence: 0,
        },
      ],
      todos: [
        {
          stamp: { date: utcDate },
          start: { date: utcDate },
          summary: "123",
          uid: "123",
          duration: { days: 2 },
          sequence: 0,
          percentComplete: 25,
        },
      ],
    }),
  },
  {
    name: "DESCRIPTION with ALTREP (gh#197)",
    calendar: calendar({
      events: [
        {
          stamp: { date },
          start: { date },
          summary: "123",
          uid: "123",
          duration: { days: 2 },
          descriptionAltRep: "data:text/html,%3Cb%3Erich%3C%2Fb%3E",
          description: "rich",
        },
      ],
    }),
  },
  {
    name: "date-less todo (gh#257)",
    calendar: calendar({
      todos: [{ stamp: { date: utcDate }, summary: "123", uid: "123" }],
    }),
  },
  {
    name: "todo with DUE only",
    calendar: calendar({
      todos: [{ stamp: { date }, due: { date }, summary: "Title", uid: "1", description: "1" }],
    }),
  },
  {
    name: "free/busy with start and duration",
    calendar: calendar({
      freeBusy: [
        {
          stamp: { date: utcDate },
          start: { date: utcDate },
          uid: "123",
          freeBusy: [
            { type: "BUSY", values: [{ start: utcDate, duration: { hours: 2 } }] },
          ],
        },
      ],
    }),
  },
  {
    name: "timezone DTSTART is a local time (gh#232)",
    calendar: calendar({
      timezones: [
        {
          id: "America/New_York",
          props: [
            {
              type: "STANDARD",
              offsetFrom: "-0500",
              offsetTo: "-0400",
              start: new Date("2025-10-01T12:00:00-04:00"),
            },
          ],
        },
      ],
    }),
  },
  {
    // v2 wrote the wall clock local.date, not date: the instant is taken from local.date.
    name: "local.date wins over a date that does not match it",
    calendar: calendar({
      timezones: [customTimezone],
      events: [
        {
          uid: "iana",
          stamp: { date: utcDate },
          start: {
            date: utcDate,
            local: {
              date: new Date("2025-02-20T12:00:00Z"),
              timezone: "Europe/Berlin",
              tzoffset: "+0100",
            },
          },
          duration: { hours: 1 },
          summary: "IANA timezone",
        },
        {
          uid: "vtimezone",
          stamp: { date: utcDate },
          start: {
            date: utcDate,
            local: {
              date: new Date("2025-07-01T10:00:00Z"),
              timezone: "Custom/Zone",
              tzoffset: "+0200",
            },
          },
          duration: { hours: 1 },
          summary: "VTIMEZONE of the calendar",
        },
      ],
    }),
  },
  // Every v2 field.
  {
    name: "every field",
    calendar: calendar({
      method: "PUBLISH",
      name: "My calendar",
      timezones: [customTimezone],
      events: [
        fullEvent,
        {
          uid: "custom-zone",
          stamp: { date: utcDate },
          start: customZoneDate,
          end: {
            date: new Date("2025-07-01T09:00:00Z"),
            local: {
              date: new Date("2025-07-01T11:00:00Z"),
              timezone: "Custom/Zone",
              tzoffset: "+0200",
            },
          },
          summary: "In a VTIMEZONE of the calendar",
        },
        {
          uid: "all-day",
          stamp: { date: utcDate },
          start: { date: new Date("2025-03-13T00:00:00Z"), type: "DATE" },
          end: { date: new Date("2025-03-14T00:00:00Z"), type: "DATE" },
          summary: "All day",
        },
      ],
      todos: [fullTodo],
      journals: [fullJournal],
      freeBusy: [fullFreeBusy],
    }),
  },
];
