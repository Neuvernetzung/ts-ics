import { convertIcsCalendar, convertIcsEvent } from "@/lib";
import { convertIcsTimeStamp } from "@/lib/parse/values/timeStamp";
import { getLine } from "@/lib/parse/utils/line";
import { icsTestData } from "../utils";
import { getLocalDate } from "@/utils";

// https://github.com/Neuvernetzung/ts-ics/issues/275

const originalTz = process.env.TZ;

afterEach(() => {
	process.env.TZ = originalTz;
});

const floatingDate = new Date(Date.UTC(2026, 5, 15, 12, 0, 0));

it("Unknown TZID is parsed as floating time and keeps the TZID", () => {
	const { line } = getLine("DTSTART;TZID=Foo/Bar:20260615T120000");

	const parsed = convertIcsTimeStamp(undefined, line);

	expect(parsed.date).toEqual(floatingDate);
	expect(parsed.timezone).toBe("Foo/Bar");
	expect(parsed.floating).toBe(true);
	expect(getLocalDate(parsed)).toEqual(floatingDate);
});

it.each(["UTC", "America/New_York", "Asia/Kolkata", "Pacific/Chatham"])(
	"Unknown TZID does not depend on the process timezone (TZ=%s)",
	(tz) => {
		process.env.TZ = tz;

		const { line } = getLine("DTSTART;TZID=Foo/Bar:20260615T120000");

		expect(convertIcsTimeStamp(undefined, line).date).toEqual(floatingDate);
	},
);

it("Unknown TZID throws with onUnknownTimezone: throw", () => {
	const { line } = getLine("DTSTART;TZID=Foo/Bar:20260615T120000");

	expect(() =>
		convertIcsTimeStamp(undefined, line, { onUnknownTimezone: "throw" }),
	).toThrow('Unknown timezone "Foo/Bar"');
});

it("onUnknownTimezone: throw does not affect IANA timezones, VTIMEZONEs and UTC values", () => {
	const options = { onUnknownTimezone: "throw" as const };

	const iana = convertIcsTimeStamp(
		undefined,
		getLine("DTSTART;TZID=Europe/Berlin:20260615T120000").line,
		options,
	);
	expect(iana.date).toEqual(new Date(Date.UTC(2026, 5, 15, 10, 0, 0)));
	expect(iana.timezone).toBe("Europe/Berlin");
	expect(getLocalDate(iana)).toEqual(floatingDate);

	const utc = convertIcsTimeStamp(
		undefined,
		getLine("DTSTART:20260615T120000Z").line,
		options,
	);
	expect(utc.date).toEqual(floatingDate);

	const date = convertIcsTimeStamp(
		undefined,
		getLine("DTSTART;VALUE=DATE;TZID=Foo/Bar:20260615").line,
		options,
	);
	expect(date.date).toEqual(new Date(Date.UTC(2026, 5, 15)));

	const vTimezone = convertIcsCalendar(
		undefined,
		icsTestData([
			"BEGIN:VCALENDAR",
			"VERSION:2.0",
			"PRODID:test",
			"BEGIN:VTIMEZONE",
			"TZID:Custom Zone",
			"BEGIN:STANDARD",
			"DTSTART:19700101T000000",
			"TZOFFSETFROM:+0300",
			"TZOFFSETTO:+0300",
			"END:STANDARD",
			"END:VTIMEZONE",
			"BEGIN:VEVENT",
			"UID:custom",
			"DTSTAMP:20260101T000000Z",
			"DTSTART;TZID=Custom Zone:20260615T120000",
			"END:VEVENT",
			"END:VCALENDAR",
		]),
		options,
	);
	expect(vTimezone.events?.[0].start.date).toEqual(
		new Date(Date.UTC(2026, 5, 15, 9, 0, 0)),
	);
});

const calendarWithUnknownTzid = icsTestData([
	"BEGIN:VCALENDAR",
	"VERSION:2.0",
	"PRODID:test",
	"BEGIN:VEVENT",
	"UID:test-unknown-tz",
	"DTSTAMP:20260101T000000Z",
	"DTSTART;TZID=Foo/Bar:20260615T120000",
	"EXDATE;TZID=Foo/Bar:20260616T120000",
	"RECURRENCE-ID;TZID=Foo/Bar:20260617T120000",
	"END:VEVENT",
	"END:VCALENDAR",
]);

it("Calendar parse treats unknown TZIDs as floating by default", () => {
	const calendar = convertIcsCalendar(undefined, calendarWithUnknownTzid);
	const event = calendar.events?.[0];

	expect(event?.start.date).toEqual(floatingDate);
	expect(event?.start.timezone).toBe("Foo/Bar");
	expect(event?.exceptionDates?.[0].date).toEqual(
		new Date(Date.UTC(2026, 5, 16, 12, 0, 0)),
	);
	expect(event?.recurrenceId?.value.date).toEqual(
		new Date(Date.UTC(2026, 5, 17, 12, 0, 0)),
	);
});

it("onUnknownTimezone is passed from the calendar to its components", () => {
	expect(() =>
		convertIcsCalendar(undefined, calendarWithUnknownTzid, {
			onUnknownTimezone: "throw",
		}),
	).toThrow('Unknown timezone "Foo/Bar"');
});

it.each([
	"DTSTART;TZID=Foo/Bar:20260615T120000",
	"EXDATE;TZID=Foo/Bar:20260615T120000",
	"RECURRENCE-ID;TZID=Foo/Bar:20260615T120000",
])("Event parse throws on %s with onUnknownTimezone: throw", (property) => {
	const event = icsTestData([
		"BEGIN:VEVENT",
		"UID:test",
		"DTSTAMP:20260101T000000Z",
		"DTSTART:20260615T120000Z",
		property,
		"END:VEVENT",
	]);

	expect(() => convertIcsEvent(undefined, event)).not.toThrow();
	expect(() =>
		convertIcsEvent(undefined, event, { onUnknownTimezone: "throw" }),
	).toThrow('Unknown timezone "Foo/Bar"');
});
