import { generateIcsEvent } from "@/lib/generate/components/event";
import { generateIcsJournal } from "@/lib/generate/components/journal";
import { generateIcsTimezoneProp } from "@/lib/generate/components/timezoneProp";
import { generateIcsTodo } from "@/lib/generate/components/todo";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsJournal } from "@/lib/parse/components/journal";
import { convertIcsTimezone } from "@/lib/parse/components/timezone";
import { convertIcsTimezoneProp } from "@/lib/parse/components/timezoneProp";
import { convertIcsTodo } from "@/lib/parse/components/todo";
import type { IcsRecurrenceDates, IcsTimezone } from "@/types";
import { getTimezoneObjectOffset } from "@/utils";
import { icsTestData } from "../utils";

// #224: RDATE in VEVENT, VTODO, VJOURNAL and in STANDARD/DAYLIGHT (RFC 5545 §3.8.5.2).

const unfold = (ics: string) => ics.replace(/\r\n /g, "");

const rdateLines = [
	"RDATE:19970714T123000Z",
	"RDATE;TZID=America/New_York:19970714T083000,19970715T083000",
	"RDATE;VALUE=DATE:19970101,19970120",
	"RDATE;VALUE=PERIOD:19960403T020000Z/19960403T040000Z,19960404T010000Z/PT3H",
	"RDATE;VALUE=PERIOD;TZID=America/New_York;X-FOO=bar:19960403T020000/19960403T040000",
];

const recurrenceDates: IcsRecurrenceDates = [
	{ date: new Date("1997-07-14T12:30:00Z"), type: "DATE-TIME" },
	{
		date: new Date("1997-07-14T12:30:00Z"),
		type: "DATE-TIME",
		local: {
			date: new Date("1997-07-14T08:30:00Z"),
			timezone: "America/New_York",
			tzoffset: "-0400",
		},
	},
	{
		date: new Date("1997-07-15T12:30:00Z"),
		type: "DATE-TIME",
		local: {
			date: new Date("1997-07-15T08:30:00Z"),
			timezone: "America/New_York",
			tzoffset: "-0400",
		},
	},
	{ date: new Date("1997-01-01T00:00:00Z"), type: "DATE" },
	{ date: new Date("1997-01-20T00:00:00Z"), type: "DATE" },
	{
		type: "PERIOD",
		date: new Date("1996-04-03T02:00:00Z"),
		end: { date: new Date("1996-04-03T04:00:00Z") },
	},
	{
		type: "PERIOD",
		date: new Date("1996-04-04T01:00:00Z"),
		duration: { hours: 3 },
	},
	{
		type: "PERIOD",
		date: new Date("1996-04-03T07:00:00Z"),
		local: {
			date: new Date("1996-04-03T02:00:00Z"),
			timezone: "America/New_York",
			tzoffset: "-0500",
		},
		end: {
			date: new Date("1996-04-03T09:00:00Z"),
			local: {
				date: new Date("1996-04-03T04:00:00Z"),
				timezone: "America/New_York",
				tzoffset: "-0500",
			},
		},
		nonStandard: { "X-FOO": "bar" },
	},
];

const component = (name: string, lines: string[]) =>
	icsTestData([
		`BEGIN:${name}`,
		"UID:1",
		"DTSTAMP:20250101T100000Z",
		...(name === "VEVENT" ? ["DTSTART:19970101T100000Z", "DURATION:PT1H"] : []),
		...lines,
		`END:${name}`,
	]);

const components = [
	["VEVENT", convertIcsEvent, generateIcsEvent],
	["VTODO", convertIcsTodo, generateIcsTodo],
	["VJOURNAL", convertIcsJournal, generateIcsJournal],
] as const;

describe("VEVENT, VTODO and VJOURNAL", () => {
	it.each(components)("Parses every RDATE of a %s", (name, convert) => {
		const parsed = convert(undefined, component(name, rdateLines));

		expect(parsed.recurrenceDates).toEqual(recurrenceDates);
	});

	it.each(components)(
		"Generates every RDATE of a %s and parses it again",
		(name, convert, generate) => {
			const parsed = convert(undefined, component(name, rdateLines));
			// biome-ignore lint/suspicious/noExplicitAny: each generator takes its own component type
			const ics = unfold((generate as (v: any) => string)(parsed));

			expect(ics).toContain("RDATE;VALUE=DATE-TIME:19970714T123000Z");
			expect(ics).toContain(
				"RDATE;VALUE=DATE-TIME;TZID=America/New_York:19970715T083000",
			);
			expect(ics).toContain("RDATE;VALUE=DATE:19970120");
			expect(ics).toContain(
				"RDATE;VALUE=PERIOD:19960403T020000Z/19960403T040000Z",
			);
			expect(ics).toContain("RDATE;VALUE=PERIOD:19960404T010000Z/PT3H");
			expect(ics).toContain(
				"RDATE;VALUE=PERIOD;TZID=America/New_York;X-FOO=bar:19960403T020000/19960403T040000",
			);

			expect(convert(undefined, ics).recurrenceDates).toEqual(recurrenceDates);
		},
	);
});

describe("STANDARD and DAYLIGHT", () => {
	const timezonePropLines = [
		"BEGIN:DAYLIGHT",
		"DTSTART:19740106T020000",
		"RDATE:19750223T020000",
		"RDATE;X-FOO=bar:19760229T020000,19770227T020000",
		"TZOFFSETFROM:-0500",
		"TZOFFSETTO:-0400",
		"END:DAYLIGHT",
	];

	it("Parses every RDATE as a local time in TZOFFSETFROM", () => {
		const prop = convertIcsTimezoneProp(
			undefined,
			icsTestData(timezonePropLines),
		);

		expect(prop.recurrenceDates).toEqual([
			{ value: new Date("1975-02-23T07:00:00Z") },
			{ value: new Date("1976-02-29T07:00:00Z"), nonStandard: { "X-FOO": "bar" } },
			{ value: new Date("1977-02-27T07:00:00Z"), nonStandard: { "X-FOO": "bar" } },
		]);
		expect(prop).not.toHaveProperty("recurrenceDate");
	});

	it("Generates every RDATE as a local time in TZOFFSETFROM", () => {
		const prop = convertIcsTimezoneProp(
			undefined,
			icsTestData(timezonePropLines),
		);
		const ics = generateIcsTimezoneProp(prop);

		expect(ics).toContain("RDATE:19750223T020000\r\n");
		expect(ics).toContain("RDATE;X-FOO=bar:19760229T020000\r\n");
		expect(ics).toContain("RDATE;X-FOO=bar:19770227T020000\r\n");
		expect(convertIcsTimezoneProp(undefined, ics)).toEqual(prop);
	});

	it("Uses every RDATE onset to resolve offsets", () => {
		const timezone = convertIcsTimezone(
			undefined,
			icsTestData([
				"BEGIN:VTIMEZONE",
				"TZID:Custom/RDATE",
				"BEGIN:STANDARD",
				"DTSTART:19700101T000000",
				"RDATE:19741027T020000,19751026T020000",
				"RDATE:19761031T020000",
				"TZOFFSETFROM:-0400",
				"TZOFFSETTO:-0500",
				"END:STANDARD",
				...timezonePropLines,
				"END:VTIMEZONE",
			]),
		) as IcsTimezone;

		const offsetAt = (iso: string) =>
			getTimezoneObjectOffset(new Date(iso), "Custom/RDATE", [timezone])
				?.offset;

		expect(offsetAt("1974-06-01T00:00:00Z")).toBe("-0400");
		expect(offsetAt("1974-12-01T00:00:00Z")).toBe("-0500");
		// Second value of the first RDATE line, then the RDATE of the DAYLIGHT prop.
		expect(offsetAt("1975-01-01T00:00:00Z")).toBe("-0500");
		expect(offsetAt("1975-06-01T00:00:00Z")).toBe("-0400");
		expect(offsetAt("1975-12-01T00:00:00Z")).toBe("-0500");
		// Second RDATE line of the DAYLIGHT prop, then of the STANDARD prop.
		expect(offsetAt("1976-06-01T00:00:00Z")).toBe("-0400");
		expect(offsetAt("1976-12-01T00:00:00Z")).toBe("-0500");
		expect(offsetAt("1977-06-01T00:00:00Z")).toBe("-0400");
	});
});
