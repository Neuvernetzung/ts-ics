import { convertIcsCalendar, generateIcsCalendar, generateIcsTimeStamp } from "@/lib";
import type { IcsCalendar, IcsDateObject } from "@/types";

// https://github.com/Neuvernetzung/ts-ics/issues/275

const unknownTzDate: IcsDateObject = {
	date: new Date(Date.UTC(2026, 5, 15, 12, 0, 0)),
	type: "DATE-TIME",
	local: {
		date: new Date(Date.UTC(2026, 5, 15, 12, 0, 0)),
		timezone: "Foo/Bar",
		tzoffset: "+0000",
	},
};

it("Unknown TZID is generated as floating time without TZID", () => {
	expect(generateIcsTimeStamp("DTSTART", unknownTzDate)).toBe(
		"DTSTART;VALUE=DATE-TIME:20260615T120000\r\n",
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
		local: {
			date: new Date(Date.UTC(2026, 5, 15, 12, 0, 0)),
			timezone: "Europe/Berlin",
			tzoffset: "+0200",
		},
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
	expect(ics).toContain("DTSTART;VALUE=DATE-TIME:20260615T120000\r\n");
	expect(ics).toContain("EXDATE;VALUE=DATE-TIME:20260615T120000\r\n");
	expect(ics).toContain("RECURRENCE-ID;VALUE=DATE-TIME:20260615T120000\r\n");
});

it("onUnknownTimezone is passed from the calendar to its components", () => {
	expect(() =>
		generateIcsCalendar(calendar, { onUnknownTimezone: "throw" }),
	).toThrow('Unknown timezone "Foo/Bar"');
});

it("Parsing and generating an unknown TZID keeps the wall clock", () => {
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
		"DTSTART;VALUE=DATE-TIME:20260615T120000\r\n",
	);
});
