import { convertIcsCalendar, generateIcsTimeStamp } from "@/lib";
import { convertIcsTimeStamp } from "@/lib/parse/values/timeStamp";
import { getLine } from "@/lib/parse/utils/line";
import type { IcsTimezone } from "@/types";
import { getLocalDate, getUtcDateFromLocal } from "@/utils";
import { icsTestData } from "../utils";

// https://github.com/Neuvernetzung/ts-ics/issues/293
// A date object keeps the UTC instant in `date` and the TZID in `timezone`; the wall clock is derived.

const berlin = icsTestData([
	"BEGIN:VCALENDAR",
	"VERSION:2.0",
	"PRODID:test",
	"BEGIN:VTIMEZONE",
	"TZID:Custom Berlin",
	"BEGIN:DAYLIGHT",
	"DTSTART:19810329T020000",
	"RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
	"TZOFFSETFROM:+0100",
	"TZOFFSETTO:+0200",
	"END:DAYLIGHT",
	"BEGIN:STANDARD",
	"DTSTART:19961027T030000",
	"RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
	"TZOFFSETFROM:+0200",
	"TZOFFSETTO:+0100",
	"END:STANDARD",
	"END:VTIMEZONE",
	"END:VCALENDAR",
]);

const timezones = convertIcsCalendar(undefined, berlin)
	.timezones as IcsTimezone[];

const zones: [string, IcsTimezone[] | undefined][] = [
	["Europe/Berlin", undefined],
	["Custom Berlin", timezones],
];

// 2026: CEST starts 2026-03-29T01:00Z, CET starts 2026-10-25T01:00Z.
describe.each(zones)("Wall clock in %s", (tzid, tzs) => {
	const parse = (value: string) =>
		convertIcsTimeStamp(
			undefined,
			getLine(`DTSTART;VALUE=DATE-TIME;TZID=${tzid}:${value}`).line,
			{
				timezones: tzs,
			},
		);

	const wall = (iso: string) => new Date(`${iso}Z`);

	it.each([
		// Summer and winter.
		["20260615T120000", "2026-06-15T10:00:00Z"],
		["20260115T120000", "2026-01-15T11:00:00Z"],
		// Within one offset of a transition: the offset before it is still in use.
		["20261025T013000", "2026-10-24T23:30:00Z"],
		["20260329T013000", "2026-03-29T00:30:00Z"],
		// Does not occur: read with the offset before the gap, CET (RFC 5545 §3.3.5).
		["20260329T023000", "2026-03-29T01:30:00Z"],
	])("%s is parsed as %s", (value, utc) => {
		expect(parse(value).date).toEqual(new Date(utc));
	});

	it.each([
		"20260615T120000",
		"20260115T120000",
		"20261025T013000",
		"20261025T023000",
		"20261025T033000",
		"20260329T013000",
		"20260329T033000",
	])("%s is generated unchanged", (value) => {
		const parsed = parse(value);

		expect(parsed.timezone).toBe(tzid);
		expect(
			generateIcsTimeStamp("DTSTART", parsed, undefined, { timezones: tzs }),
		).toBe(`DTSTART;VALUE=DATE-TIME;TZID=${tzid}:${value}\r\n`);
	});

	it("getLocalDate returns the wall clock", () => {
		expect(getLocalDate(parse("20261025T013000"), tzs)).toEqual(
			wall("2026-10-25T01:30:00"),
		);
	});

	it("a wall clock in the gap is generated after the gap", () => {
		expect(
			generateIcsTimeStamp("DTSTART", parse("20260329T023000"), undefined, {
				timezones: tzs,
			}),
		).toBe(`DTSTART;VALUE=DATE-TIME;TZID=${tzid}:20260329T033000\r\n`);
	});
});

it("getUtcDateFromLocal returns undefined for an unknown timezone", () => {
	expect(
		getUtcDateFromLocal(new Date("2026-06-15T12:00:00Z"), "Foo/Bar"),
	).toBeUndefined();
});

it("getLocalDate returns undefined without a timezone", () => {
	expect(getLocalDate({ date: new Date() })).toBeUndefined();
});

it("A date object without the wall clock is generated in its timezone", () => {
	expect(
		generateIcsTimeStamp("DTSTART", {
			date: new Date("2026-06-15T10:00:00Z"),
			timezone: "America/New_York",
		}),
	).toBe("DTSTART;TZID=America/New_York:20260615T060000\r\n");
});

// Only IANA: VTIMEZONE onsets from an RRULE are expanded in the process timezone, so the STANDARD onset
// is an hour off on machines with daylight saving time.
it("A wall clock that occurs twice is its first occurrence (RFC 5545 §3.3.5)", () => {
	const { line } = getLine("DTSTART;TZID=Europe/Berlin:20261025T023000");

	expect(convertIcsTimeStamp(undefined, line).date).toEqual(
		new Date("2026-10-25T00:30:00Z"),
	);
});

it("getLocalDate returns undefined for an instant whose timezone does not resolve", () => {
	expect(
		getLocalDate({ date: new Date(), timezone: "Custom Zone" }),
	).toBeUndefined();
	expect(
		getLocalDate({ date: new Date(0), timezone: "Foo/Bar", floating: true }),
	).toEqual(new Date(0));
});
