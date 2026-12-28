import { generateIcsAlarm, generateIcsTimezoneProp } from "ts-ics";

import {
  migrateAlarmToV3,
  migrateCalendarToV3,
  migrateEventToV3,
  migrateFreeBusyToV3,
  migrateJournalToV3,
  migrateTimezonePropToV3,
  migrateTimezoneToV3,
  migrateTodoToV3,
  type V2IcsEvent,
} from "../src";

const date = new Date("2025-03-13T08:30:00Z");

const event = (rest: Partial<V2IcsEvent>): V2IcsEvent =>
  ({
    uid: "1",
    stamp: { date },
    start: { date },
    summary: "Title",
    ...rest,
  }) as V2IcsEvent;

describe("migrateEventToV3", () => {
  it("wraps single values in properties", () => {
    const migrated = migrateEventToV3(
      event({
        url: "https://example.com",
        class: "PRIVATE",
        status: "CONFIRMED",
        timeTransparent: "TRANSPARENT",
        sequence: 0,
      }),
    );

    expect(migrated.uid).toEqual({ value: "1" });
    expect(migrated.url).toEqual({ value: "https://example.com" });
    expect(migrated.class).toEqual({ value: "PRIVATE" });
    expect(migrated.status).toEqual({ value: "CONFIRMED" });
    expect(migrated.timeTransparent).toEqual({ value: "TRANSPARENT" });
    expect(migrated.sequence).toEqual({ value: 0 });
  });

  it("turns description and descriptionAltRep into one text (#199)", () => {
    const migrated = migrateEventToV3(
      event({ description: "rich", descriptionAltRep: "https://example.com/rich.html" }),
    );

    expect(migrated.description).toEqual({
      value: "rich",
      altRep: "https://example.com/rich.html",
    });
    expect(migrated).not.toHaveProperty("descriptionAltRep");
  });

  it("drops descriptionAltRep without description, which v2 did not write", () => {
    const migrated = migrateEventToV3(event({ descriptionAltRep: "https://example.com" }));

    expect(migrated.description).toBeUndefined();
  });

  it("turns summary, location and comment into texts (#199, #200)", () => {
    const migrated = migrateEventToV3(event({ location: "Room", comment: "Note" }));

    expect(migrated.summary).toEqual({ value: "Title" });
    expect(migrated.location).toEqual({ value: "Room" });
    expect(migrated.comments).toEqual([{ value: "Note" }]);
    expect(migrated).not.toHaveProperty("comment");
  });

  it("turns attach into attachments (#205)", () => {
    const migrated = migrateEventToV3(event({ attach: "https://example.com/a.pdf" }));

    expect(migrated.attachments).toEqual([
      { type: "uri", url: "https://example.com/a.pdf" },
    ]);
    expect(migrated).not.toHaveProperty("attach");
  });

  it("turns categories into one CATEGORIES line", () => {
    const migrated = migrateEventToV3(event({ categories: ["A", "B"] }));

    expect(migrated.categories).toEqual([{ value: ["A", "B"] }]);
  });

  it("parses GEO into latitude and longitude", () => {
    expect(migrateEventToV3(event({ geo: "37.386013;-122.082932" })).geo).toEqual({
      value: { lat: 37.386013, lon: -122.082932 },
    });
  });

  it.each(["37.386013", "a;b", "1;2;3"])("throws for the GEO %j", (geo) => {
    expect(() => migrateEventToV3(event({ geo }))).toThrow(/GEO/);
  });

  it("parses PRIORITY into a number", () => {
    expect(migrateEventToV3(event({ priority: "5" })).priority).toEqual({ value: 5 });
    expect(migrateEventToV3(event({ priority: " 0 " })).priority).toEqual({ value: 0 });
  });

  it.each(["high", "1.5"])("throws for the PRIORITY %j", (priority) => {
    expect(() => migrateEventToV3(event({ priority }))).toThrow(/PRIORITY/);
  });

  it.each(["", "  "])("omits an empty GEO and PRIORITY %j", (value) => {
    const migrated = migrateEventToV3(event({ geo: value, priority: value }));

    expect(migrated).not.toHaveProperty("geo");
    expect(migrated).not.toHaveProperty("priority");
  });

  it("turns attendee and organizer emails into mailto: URIs (#292)", () => {
    const migrated = migrateEventToV3(
      event({
        organizer: { email: "org@example.com", sentBy: "sec@example.com" },
        attendees: [
          {
            email: "jane@example.com",
            member: "group@example.com",
            delegatedFrom: "boss@example.com",
            sentBy: "assistant@example.com",
            rsvp: false,
          },
          { email: "urn:uuid:123" },
        ],
      }),
    );

    expect(migrated.organizer).toEqual({
      uri: "mailto:org@example.com",
      sentBy: "mailto:sec@example.com",
    });
    expect(migrated.attendees).toEqual([
      {
        uri: "mailto:jane@example.com",
        member: ["mailto:group@example.com"],
        delegatedFrom: ["mailto:boss@example.com"],
        sentBy: "mailto:assistant@example.com",
        rsvp: false,
      },
      { uri: "urn:uuid:123" },
    ]);
  });

  it("flattens a local date to the instant of its wall clock and its TZID (#293)", () => {
    const migrated = migrateEventToV3(
      event({
        start: {
          date: new Date("2025-03-13T08:30:00Z"),
          local: {
            date: new Date("2025-03-13T09:30:00Z"),
            timezone: "Europe/Berlin",
            tzoffset: "+0100",
          },
        },
      }),
    );

    expect(migrated.start).toEqual({
      date: new Date("2025-03-13T08:30:00Z"),
      timezone: "Europe/Berlin",
    });
  });

  it("keeps date for a TZID that resolves nowhere, as v2 then wrote date in UTC", () => {
    const migrated = migrateEventToV3(
      event({
        start: {
          date,
          local: { date: new Date("2025-03-13T20:00:00Z"), timezone: "Nowhere/Zone", tzoffset: "+0000" },
        },
      }),
    );

    expect(migrated.start).toEqual({ date, timezone: "Nowhere/Zone" });
  });

  it("does not keep a TZID on DATE values", () => {
    const migrated = migrateEventToV3(
      event({
        start: {
          date: new Date("2025-03-13T00:00:00Z"),
          type: "DATE",
          local: { date: new Date("2025-03-13T00:00:00Z"), timezone: "Europe/Berlin", tzoffset: "+0100" },
        },
      }),
    );

    expect(migrated.start).toEqual({ date: new Date("2025-03-13T00:00:00Z"), type: "DATE" });
  });

  it("writes UNTIL from the date v2 wrote", () => {
    const migrated = migrateEventToV3(
      event({
        recurrenceRule: {
          frequency: "DAILY",
          until: {
            date,
            local: { date: new Date("2025-04-01T10:00:00Z"), timezone: "Europe/Berlin", tzoffset: "+0200" },
          },
        },
      }),
    );

    expect(migrated.recurrenceRule).toEqual({
      frequency: "DAILY",
      until: { date: new Date("2025-04-01T10:00:00Z") },
    });
  });

  it("leaves out unset and null values", () => {
    const migrated = migrateEventToV3(
      event({ location: undefined, url: null as unknown as string }),
    );

    expect(Object.keys(migrated).sort()).toEqual(["stamp", "start", "summary", "uid"]);
  });

  it("keeps nonStandard values", () => {
    const migrated = migrateEventToV3<{ wtf: string }>({
      ...event({}),
      nonStandard: { wtf: "yeah" },
    });

    expect(migrated.nonStandard).toEqual({ wtf: "yeah" });
  });
});

describe("migrateAlarmToV3", () => {
  it("wraps ACTION and REPEAT and turns texts into objects", () => {
    expect(
      migrateAlarmToV3({
        action: "email",
        description: "Body",
        summary: "Subject",
        attendees: [{ email: "jane@example.com" }],
        trigger: { type: "relative", value: { minutes: 5 } },
        duration: { minutes: 1 },
        repeat: 2,
      }),
    ).toEqual({
      action: { value: "EMAIL" },
      description: { value: "Body" },
      summary: { value: "Subject" },
      attendees: [{ uri: "mailto:jane@example.com" }],
      trigger: { type: "relative", value: { minutes: 5 } },
      duration: { minutes: 1 },
      repeat: { value: 2 },
    });
  });

  it("defaults a missing ACTION to DISPLAY, like the v2 zIcsAlarm", () => {
    const migrated = migrateAlarmToV3({
      description: "Reminder",
      trigger: { type: "relative", value: { days: 2 } },
    });

    expect(migrated.action).toEqual({ value: "DISPLAY" });
  });

  it("writes an absolute TRIGGER with VALUE=DATE-TIME (#268)", () => {
    const migrated = migrateAlarmToV3({
      action: "DISPLAY",
      description: "Reminder",
      trigger: {
        type: "absolute",
        value: {
          date,
          local: { date: new Date("2025-03-13T09:30:00Z"), timezone: "Europe/Berlin", tzoffset: "+0100" },
        },
      },
    });

    expect(migrated.trigger).toEqual({
      type: "absolute",
      value: { date, timezone: "Europe/Berlin" },
    });
    // v2 wrote `TRIGGER:20250313T083000Z`, which is read as a duration.
    expect(generateIcsAlarm(migrated)).toContain(
      "TRIGGER;VALUE=DATE-TIME:20250313T083000Z",
    );
  });
});

describe("migrateTodoToV3", () => {
  it("migrates the todo specific values", () => {
    const migrated = migrateTodoToV3({
      uid: "1",
      stamp: { date },
      due: { date },
      completed: { date },
      percentComplete: 50,
      priority: "1",
      comment: "Note",
      attach: "https://example.com",
    });

    expect(migrated).toEqual({
      uid: { value: "1" },
      stamp: { date },
      due: { date },
      completed: { date },
      percentComplete: { value: 50 },
      priority: { value: 1 },
      comments: [{ value: "Note" }],
      attachments: [{ type: "uri", url: "https://example.com" }],
    });
  });
});

describe("migrateJournalToV3", () => {
  it("turns description into descriptions (#200)", () => {
    const migrated = migrateJournalToV3({
      uid: "1",
      stamp: { date },
      description: "Entry",
    });

    expect(migrated.descriptions).toEqual([{ value: "Entry" }]);
    expect(migrated).not.toHaveProperty("description");
  });
});

describe("migrateFreeBusyToV3", () => {
  it("wraps UID and URL and turns comment into comments", () => {
    expect(
      migrateFreeBusyToV3({
        uid: "1",
        stamp: { date },
        url: "https://example.com",
        comment: "Note",
        freeBusy: [{ type: "FREE", values: [{ start: date, duration: { hours: 1 } }] }],
      }),
    ).toEqual({
      uid: { value: "1" },
      stamp: { date },
      url: { value: "https://example.com" },
      comments: [{ value: "Note" }],
      freeBusy: [{ type: "FREE", values: [{ start: date, duration: { hours: 1 } }] }],
    });
  });
});

describe("migrateTimezonePropToV3", () => {
  it("keeps the wall clock of DTSTART, which v3 writes in TZOFFSETFROM", () => {
    const migrated = migrateTimezonePropToV3({
      type: "STANDARD",
      offsetFrom: "-0500",
      offsetTo: "-0400",
      // v2: the wall clock 2025-10-01 12:00 in TZOFFSETTO
      start: new Date("2025-10-01T12:00:00-04:00"),
    });

    expect(migrated.start).toEqual({ value: new Date("2025-10-01T12:00:00-05:00") });
    expect(migrated.offsetFrom).toEqual({ value: "-0500" });
    expect(migrated.offsetTo).toEqual({ value: "-0400" });
    expect(generateIcsTimezoneProp(migrated)).toContain("DTSTART:20251001T120000");
  });

  it("turns name, comment and recurrenceDate into lists (#224)", () => {
    const migrated = migrateTimezonePropToV3({
      type: "DAYLIGHT",
      offsetFrom: "+0100",
      offsetTo: "+0200",
      start: new Date("1970-03-29T00:00:00Z"),
      name: "CEST",
      comment: "Summer",
      recurrenceDate: {
        date: new Date("2025-03-30T01:00:00Z"),
        local: { date: new Date("2025-03-30T02:00:00Z"), timezone: "Europe/Berlin", tzoffset: "+0100" },
      },
    });

    expect(migrated.names).toEqual([{ value: "CEST" }]);
    expect(migrated.comments).toEqual([{ value: "Summer" }]);
    expect(migrated.recurrenceDates).toEqual([{ value: new Date("2025-03-30T01:00:00Z") }]);
    expect(generateIcsTimezoneProp(migrated)).toContain("RDATE:20250330T020000");
  });

  it("keeps the instant of a UTC recurrenceDate", () => {
    const migrated = migrateTimezonePropToV3({
      type: "DAYLIGHT",
      offsetFrom: "+0100",
      offsetTo: "+0200",
      start: new Date("1970-03-29T00:00:00Z"),
      recurrenceDate: { date: new Date("2025-03-30T01:00:00Z") },
    });

    expect(migrated.recurrenceDates).toEqual([{ value: new Date("2025-03-30T01:00:00Z") }]);
  });
});

describe("migrateTimezoneToV3", () => {
  it("wraps TZID and TZURL and turns LAST-MODIFIED into a date object", () => {
    const lastModified = new Date("2024-01-01T00:00:00Z");

    expect(
      migrateTimezoneToV3({ id: "Custom", url: "https://example.com", lastModified, props: [] }),
    ).toEqual({
      id: { value: "Custom" },
      url: { value: "https://example.com" },
      lastModified: { date: lastModified },
      props: [],
    });
  });
});

describe("migrateCalendarToV3", () => {
  it("wraps calendar values and turns X-WR-CALNAME name into names (RFC 7986 NAME)", () => {
    expect(
      migrateCalendarToV3({
        version: "2.0",
        prodId: "-//test//EN",
        method: "REQUEST",
        name: "Team",
        nonStandard: { wtf: "yeah" },
      }),
    ).toEqual({
      version: { value: "2.0" },
      prodId: { value: "-//test//EN" },
      method: { value: "REQUEST" },
      names: [{ value: "Team" }],
      nonStandard: { wtf: "yeah" },
    });
  });

  it("resolves the TZIDs of its components against its own VTIMEZONEs", () => {
    const migrated = migrateCalendarToV3({
      version: "2.0",
      prodId: "-//test//EN",
      timezones: [
        {
          id: "Fixed/Plus3",
          props: [
            { type: "STANDARD", offsetFrom: "+0300", offsetTo: "+0300", start: new Date("1970-01-01T00:00:00Z") },
          ],
        },
      ],
      events: [
        event({
          start: {
            date: new Date(0),
            local: { date: new Date("2025-03-13T12:00:00Z"), timezone: "Fixed/Plus3", tzoffset: "+0300" },
          },
        }),
      ],
    });

    expect(migrated.events?.[0].start).toEqual({
      date: new Date("2025-03-13T09:00:00Z"),
      timezone: "Fixed/Plus3",
    });
  });
});
