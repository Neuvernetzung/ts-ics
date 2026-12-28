import {
	convertIcsCalendar,
	generateIcsCalendar,
	generateIcsEvent,
	generateIcsTimeStamp,
} from "@/lib";
import type { IcsCalendar, IcsDateObject } from "@/types";

// https://github.com/Neuvernetzung/ts-ics/issues/275

const unknownTzDate: IcsDateObject = {
	date: new Date(Date.UTC(2026, 5, 15, 12, 0, 0)),
	type: "DATE-TIME",
	timezone: "Foo/Bar",
};

it("Unknown TZID is generated in UTC without TZID - #293", () => {
	expect(generateIcsTimeStamp("DTSTART", unknownTzDate)).toBe(
		"DTSTART;VALUE=DATE-TIME:20260615T120000Z\r\n",
	);
});

it("Unknown TZID throws with onUnknownTimezone: throw", () => {
	expect(() =>
		generateIcsTimeStamp("DTSTART", unknownTzDate, undefined, {
			onUnknownTimezone: "throw",
		}),
	).toThrow('Unknown timezone "Foo/Bar"');
});

it("Known IANA TZID is still written with onUnknownTimezone: throw", () => {
	const dateObject: IcsDateObject = {
		date: new Date(Date.UTC(2026, 5, 15, 10, 0, 0)),
		type: "DATE-TIME",
		timezone: "Europe/Berlin",
	};

	expect(
		generateIcsTimeStamp("DTSTART", dateObject, undefined, {
			onUnknownTimezone: "throw",
		}),
	).toBe("DTSTART;VALUE=DATE-TIME;TZID=Europe/Berlin:20260615T120000\r\n");
});

const calendar: IcsCalendar = {
	version: { value: "2.0" },
	prodId: { value: "test" },
	events: [
		{
			uid: { value: "test" },
			summary: { value: "Test" },
			stamp: { date: new Date(Date.UTC(2026, 0, 1)) },
			start: unknownTzDate,
			duration: { hours: 1 },
			exceptionDates: [unknownTzDate],
			recurrenceId: { value: unknownTzDate },
		},
	],
};

it("Calendar generate never writes an unresolvable TZID", () => {
	const ics = generateIcsCalendar(calendar);

	expect(ics).not.toContain("TZID=Foo/Bar");
	expect(ics).toContain("DTSTART;VALUE=DATE-TIME:20260615T120000Z\r\n");
	expect(ics).toContain("EXDATE;VALUE=DATE-TIME:20260615T120000Z\r\n");
	expect(ics).toContain("RECURRENCE-ID;VALUE=DATE-TIME:20260615T120000Z\r\n");
});

it("onUnknownTimezone is passed from the calendar to its components", () => {
	expect(() =>
		generateIcsCalendar(calendar, { onUnknownTimezone: "throw" }),
	).toThrow('Unknown timezone "Foo/Bar"');
});

it("Parsing and generating an unknown TZID writes the wall clock in UTC - #293", () => {
	const parsed = convertIcsCalendar(
		undefined,
		[
			"BEGIN:VCALENDAR",
			"VERSION:2.0",
			"PRODID:test",
			"BEGIN:VEVENT",
			"UID:test",
			"DTSTAMP:20260101T000000Z",
			"DTSTART;TZID=Foo/Bar:20260615T120000",
			"END:VEVENT",
			"END:VCALENDAR",
		].join("\r\n"),
	);

	expect(generateIcsCalendar(parsed)).toContain(
		"DTSTART;VALUE=DATE-TIME:20260615T120000Z\r\n",
	);
});

it("A VTIMEZONE TZID generated without its timezone keeps the instant - #293", () => {
	const parsed = convertIcsCalendar(
		undefined,
		[
			"BEGIN:VCALENDAR",
			"VERSION:2.0",
			"PRODID:test",
			"BEGIN:VTIMEZONE",
			"TZID:W. Europe Standard Time",
			"BEGIN:STANDARD",
			"DTSTART:19700101T000000",
			"TZOFFSETFROM:+0200",
			"TZOFFSETTO:+0200",
			"END:STANDARD",
			"END:VTIMEZONE",
			"BEGIN:VEVENT",
			"UID:test",
			"DTSTAMP:20260101T000000Z",
			"DTSTART;TZID=W. Europe Standard Time:20260615T120000",
			"END:VEVENT",
			"END:VCALENDAR",
		].join("\r\n"),
	);
	const event = parsed.events?.[0];

	if (!event) throw new Error("missing event");

	// Without the VTIMEZONE: the same instant in UTC, not 10:00 as a local time.
	expect(generateIcsEvent(event)).toContain(
		"DTSTART;VALUE=DATE-TIME:20260615T100000Z\r\n",
	);
	expect(generateIcsEvent(event, { timezones: parsed.timezones })).toContain(
		"DTSTART;VALUE=DATE-TIME;TZID=W. Europe Standard Time:20260615T120000\r\n",
	);
});
