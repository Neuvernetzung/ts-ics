import { convertIcsCalendar } from "@/lib";
import type { IcsRecurrenceRule } from "@/types";
import { extendByRecurrenceRule, getLocalDateFromUtc } from "@/utils";
import { icsTestData } from "../utils";

// https://github.com/Neuvernetzung/ts-ics/issues/346
// The results must not depend on the timezone of the process. CI runs this suite under several `TZ`s.
const calendar = convertIcsCalendar(
	undefined,
	icsTestData([
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//ts-ics//test//EN",
		"BEGIN:VTIMEZONE",
		"TZID:Custom/Berlin",
		"BEGIN:DAYLIGHT",
		"DTSTART:19700329T020000",
		"RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
		"TZOFFSETFROM:+0100",
		"TZOFFSETTO:+0200",
		"END:DAYLIGHT",
		"BEGIN:STANDARD",
		"DTSTART:19701025T030000",
		"RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
		"TZOFFSETFROM:+0200",
		"TZOFFSETTO:+0100",
		"END:STANDARD",
		"END:VTIMEZONE",
		"BEGIN:VEVENT",
		"UID:346",
		"DTSTAMP:20250101T000000Z",
		"DTSTART;TZID=Custom/Berlin:20250330T120000",
		"RRULE:FREQ=MONTHLY;BYDAY=1MO;COUNT=9",
		"END:VEVENT",
		"END:VCALENDAR",
	]),
);

const event = calendar.events?.[0];

it("reads DTSTART with the VTIMEZONE onset on the right Sunday", () => {
	// 2025-03-30 is the last Sunday of March: 12:00 CEST.
	expect(event?.start?.date.toISOString()).toBe("2025-03-30T10:00:00.000Z");
});

it("expands VTIMEZONE onsets on the last Sunday at 01:00Z", () => {
	const offsetHours = (utc: string) => {
		const date = new Date(utc);
		const local = getLocalDateFromUtc(date, "Custom/Berlin", calendar.timezones);
		return local && (local.getTime() - date.getTime()) / 3_600_000;
	};

	expect(offsetHours("2025-03-30T00:59:59Z")).toBe(1);
	expect(offsetHours("2025-03-30T01:00:00Z")).toBe(2);
	expect(offsetHours("2025-10-26T00:59:59Z")).toBe(2);
	expect(offsetHours("2025-10-26T01:00:00Z")).toBe(1);
});

it("keeps the wall clock of DTSTART in its TZID across DST", () => {
	if (!event?.start || !event.recurrenceRule) throw new Error("no event");

	const dates = extendByRecurrenceRule(event.recurrenceRule, {
		start: event.start,
		timezones: calendar.timezones,
	}).map((date) => date.toISOString());

	expect(dates).toEqual([
		"2025-04-07T10:00:00.000Z",
		"2025-05-05T10:00:00.000Z",
		"2025-06-02T10:00:00.000Z",
		"2025-07-07T10:00:00.000Z",
		"2025-08-04T10:00:00.000Z",
		"2025-09-01T10:00:00.000Z",
		"2025-10-06T10:00:00.000Z",
		// 12:00 CET after the end of DST.
		"2025-11-03T11:00:00.000Z",
		"2025-12-01T11:00:00.000Z",
	]);
});

it("keeps the wall clock of an IANA TZID across DST", () => {
	if (!event?.recurrenceRule) throw new Error("no event");

	const dates = extendByRecurrenceRule(event.recurrenceRule, {
		start: {
			date: new Date("2025-03-03T16:00:00Z"), // 08:00 PST
			timezone: "America/Los_Angeles",
		},
	}).map((date) => date.toISOString());

	expect(dates.slice(0, 3)).toEqual([
		"2025-03-03T16:00:00.000Z",
		"2025-04-07T15:00:00.000Z", // 08:00 PDT
		"2025-05-05T15:00:00.000Z",
	]);
	expect(dates.at(-1)).toBe("2025-11-03T16:00:00.000Z"); // 08:00 PST
});

it("keeps the UTC time without a TZID", () => {
	if (!event?.recurrenceRule) throw new Error("no event");

	const dates = extendByRecurrenceRule(event.recurrenceRule, {
		start: new Date("2025-03-03T16:00:00Z"),
	}).map((date) => date.toISOString().slice(11));

	expect(new Set(dates)).toEqual(new Set(["16:00:00.000Z"]));
});

it("resolves a wall clock in the gap with the offset before it", () => {
	const dates = extendByRecurrenceRule(
		{ frequency: "DAILY", count: 3 },
		{
			start: {
				date: new Date("2025-03-29T01:30:00Z"), // 02:30 CET
				timezone: "Custom/Berlin",
			},
			timezones: calendar.timezones,
		},
	).map((date) => date.toISOString());

	expect(dates).toEqual([
		"2025-03-29T01:30:00.000Z",
		// 02:30 does not exist on 2025-03-30: read with +0100, i.e. 03:30 CEST.
		"2025-03-30T01:30:00.000Z",
		"2025-03-31T00:30:00.000Z",
	]);
});

describe("sub-daily occurrences around a UTC offset change", () => {
	const run = (rule: IcsRecurrenceRule, date: string) =>
		extendByRecurrenceRule(rule, {
			start: { date: new Date(date), timezone: "Europe/Berlin" },
		}).map((occurrence) => occurrence.toISOString().slice(5, 16));

	it("counts an instant given by two wall clocks around the gap once", () => {
		expect(
			run({ frequency: "HOURLY", count: 4 }, "2025-03-29T23:00:00Z"),
		).toEqual(["03-29T23:00", "03-30T00:00", "03-30T01:00", "03-30T02:00"]);
	});

	it("keeps the order when the gap shifts a wall clock past the next one", () => {
		expect(
			run(
				{ frequency: "MINUTELY", interval: 30, count: 5 },
				"2025-03-30T00:30:00Z",
			),
		).toEqual([
			"03-30T00:30",
			"03-30T01:00",
			"03-30T01:30",
			"03-30T02:00",
			"03-30T02:30",
		]);
	});

	it("starts at the given instant in the second pass of an overlap", () => {
		expect(
			run({ frequency: "DAILY", count: 2 }, "2025-10-26T01:30:00Z"),
		).toEqual(["10-26T01:30", "10-27T01:30"]);
	});
});

it("returns plain dates", () => {
	const [date] = extendByRecurrenceRule(
		{ frequency: "DAILY", count: 1 },
		{ start: new Date("2025-01-01T00:00:00Z") },
	);

	expect(date.constructor).toBe(Date);
});
