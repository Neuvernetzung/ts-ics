import { generateIcsTodo } from "@/lib";
import type { IcsDateObject, IcsTodo } from "@/types";

it("Generate non standard value", () => {
  const date = new Date(2025, 2, 13);

  const todo: IcsTodo = {
    nonStandard: { wtf: "yeah" },
    stamp: { date },
    start: { date },
    summary: { value: "123" },
    uid: { value: "123" },
    duration: { days: 2 },
  };

  const todoString = generateIcsTodo<{ wtf: string }>(todo, {
    nonStandard: {
      wtf: { name: "X-WTF", generate: (v) => ({ value: v.toString() }) },
    },
  });

  expect(todoString).toContain("X-WTF:yeah");
});

it("Generate todo - handle RECURRENCE-ID correctly gh#159", () => {
  const date = new Date("2025-02-20T00:00:00Z");

  const todo: IcsTodo = {
    stamp: { date },
    start: { date },
    summary: { value: "123" },
    uid: { value: "123" },
    recurrenceId: { value: { date }, range: "THISANDFUTURE" },
    duration: { days: 2 },
  };

  const todoString = generateIcsTodo(todo);

  expect(todoString).not.toContain("RECURRENCE-ID:[object Object]");
  expect(todoString).toContain(
    "RECURRENCE-ID;RANGE=THISANDFUTURE:20250220T000000Z"
  );
});

describe("Ensure Stamp is always generated in UTC Format", () => {
  // DTSTAMP MUST be in UTC - https://www.rfc-editor.org/rfc/rfc5545#section-3.8.7.2
  const utcDate = new Date("2025-02-20T00:00:00Z");
  const localDate = new Date("2025-02-20T12:00:00+0200");

  it("utc date", () => {
    const todo: IcsTodo = {
      stamp: { date: utcDate },
      start: { date: utcDate },
      summary: { value: "123" },
      uid: { value: "123" },
      duration: { days: 2 },
    };

    const todoString = generateIcsTodo(todo);

    expect(todoString).toContain("DTSTAMP:20250220T000000Z");
  });

  it("local date", () => {
    const todo: IcsTodo = {
      stamp: { date: localDate },
      start: { date: utcDate },
      summary: { value: "123" },
      uid: { value: "123" },
      duration: { days: 2 },
    };

    const todoString = generateIcsTodo(todo);

    expect(todoString).toContain("DTSTAMP:20250220T100000Z");
  });

  it("specified in local date", () => {
    const todo: IcsTodo = {
      stamp: {
        date: utcDate,
        local: {
          date: localDate,
          timezone: "Europe/Berlin",
          tzoffset: "+0200",
        },
      },
      start: { date: utcDate },
      summary: { value: "123" },
      uid: { value: "123" },
      duration: { days: 2 },
    };

    const todoString = generateIcsTodo(todo);

    expect(todoString).toContain("DTSTAMP:20250220T000000Z");
  });
});

it("SEQUENCE is generated correctly gh#174", () => {
  const date = new Date("2025-02-20T00:00:00Z");

  const todo: IcsTodo = {
    stamp: { date },
    start: { date },
    summary: { value: "123" },
    uid: { value: "123" },
    duration: { days: 2 },
    sequence: { value: 0 },
  };

  const todoString = generateIcsTodo(todo);

  expect(todoString).toContain("SEQUENCE:0\r\n");
});

it("PERCENT-COMPLETE is generated correctly", () => {
  const date = new Date("2025-02-20T00:00:00Z");

  const todo: IcsTodo = {
    stamp: { date },
    start: { date },
    summary: { value: "123" },
    uid: { value: "123" },
    duration: { days: 2 },
    percentComplete: { value: 25 },
  };

  const todoString = generateIcsTodo(todo);

  expect(todoString).toContain("PERCENT-COMPLETE:25\r\n");
});

it("Generate date-less todo gh#257", () => {
  const todo: IcsTodo = {
    stamp: { date: new Date("2025-02-20T00:00:00Z") },
    summary: { value: "123" },
    uid: { value: "123" },
  };

  const todoString = generateIcsTodo(todo);

  expect(todoString).toContain("BEGIN:VTODO");
  expect(todoString).toContain("UID:123");
  expect(todoString).toContain("DTSTAMP:20250220T000000Z");
  expect(todoString).not.toContain("DTSTART");
  expect(todoString).not.toContain("DUE");
  expect(todoString).not.toContain("DURATION");
});

it("Generate todo - CREATED, LAST-MODIFIED and COMPLETED in UTC - gh#274", () => {
  const local: IcsDateObject = {
    date: new Date("2025-04-14T08:30+0200"),
    type: "DATE-TIME",
    local: {
      date: new Date("2025-04-14T08:30Z"),
      timezone: "Europe/Berlin",
      tzoffset: "+0200",
    },
  };

  const todo: IcsTodo = {
    stamp: local,
    uid: { value: "123" },
    created: local,
    lastModified: local,
    completed: local,
  };

  const todoString = generateIcsTodo(todo);

  expect(todoString).toContain("DTSTAMP;VALUE=DATE-TIME:20250414T063000Z");
  expect(todoString).toContain("CREATED;VALUE=DATE-TIME:20250414T063000Z");
  expect(todoString).toContain(
    "LAST-MODIFIED;VALUE=DATE-TIME:20250414T063000Z"
  );
  expect(todoString).toContain("COMPLETED;VALUE=DATE-TIME:20250414T063000Z");
  expect(todoString).not.toContain("TZID");
});

it("Generate todo with nested alarm gh#276", () => {
  const date = new Date("2025-02-20T00:00:00Z");

  const todo: IcsTodo = {
    stamp: { date },
    due: { date },
    summary: { value: "123" },
    uid: { value: "123" },
    alarms: [
      {
        action: { value: "DISPLAY" },
        description: { value: "Reminder" },
        trigger: { type: "relative", value: { before: true, minutes: 15 } },
      },
    ],
  };

  const todoString = generateIcsTodo(todo);

  expect(todoString).toContain(
    "BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Reminder\r\nTRIGGER:-PT15M\r\nEND:VALARM\r\nEND:VTODO"
  );
});
