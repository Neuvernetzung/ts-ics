import * as z from "zod";
import { convertIcsTimezoneProp } from "@/lib";
import { icsTestData } from "../utils";

it("Type is correctly set - DAYLIGHT", async () => {
	const timeZonePropString = icsTestData([
		"BEGIN:DAYLIGHT",
		"DTSTART:20070311T020000",
		"TZOFFSETFROM:-0500",
		"TZOFFSETTO:-0400",
		"TZNAME:EDT",
		"END:DAYLIGHT",
	]);

	const timeZoneProp = convertIcsTimezoneProp(undefined, timeZonePropString);

	expect(timeZoneProp.type).toBe("DAYLIGHT");
});

it("Type is correctly set - STANDARD", async () => {
	const timeZonePropString = icsTestData([
		"BEGIN:STANDARD",
		"DTSTART:20070311T020000",
		"TZOFFSETFROM:-0500",
		"TZOFFSETTO:-0400",
		"TZNAME:EDT",
		"END:STANDARD",
	]);

	const timeZoneProp = convertIcsTimezoneProp(undefined, timeZonePropString);

	expect(timeZoneProp.type).toBe("STANDARD");
});

it("Test non standard value", async () => {
	const nonStandardValue = "yeah";

	const timeZonePropString = icsTestData([
		"BEGIN:DAYLIGHT",
		"DTSTART:20070311T020000",
		"TZOFFSETFROM:-0500",
		"TZOFFSETTO:-0400",
		"TZNAME:EDT",
		`X-WTF:${nonStandardValue}`,
		"END:DAYLIGHT",
	]);

	const timeZoneProp = convertIcsTimezoneProp(undefined, timeZonePropString, {
		nonStandard: {
			wtf: {
				name: "X-WTF",
				convert: ({ line }) => line.value,
				schema: z.string(),
			},
		},
	});

	expect(timeZoneProp.nonStandard?.wtf).toBe(nonStandardValue);
});

it("Convert DTSTART - MUST be specified as a date with a local time value - gh#232", async () => {
	const date = new Date("2025-10-01T12:00:00-05:00");

	const timeZonePropString = icsTestData([
		"BEGIN:DAYLIGHT",
		"DTSTART:20251001T120000",
		"TZOFFSETFROM:-0500",
		"TZOFFSETTO:-0400",
		"TZNAME:EDT",
		"END:DAYLIGHT",
	]);

	const timeZoneProp = convertIcsTimezoneProp(undefined, timeZonePropString);

	expect(timeZoneProp.start.value).toStrictEqual(date);
});

it("Resolves DTSTART with TZOFFSETFROM - DAYLIGHT - gh#278", async () => {
	const timeZonePropString = icsTestData([
		"BEGIN:DAYLIGHT",
		"TZOFFSETFROM:+0100",
		"TZOFFSETTO:+0200",
		"TZNAME:CEST",
		"DTSTART:19700329T020000",
		"RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
		"END:DAYLIGHT",
	]);

	const timeZoneProp = convertIcsTimezoneProp(undefined, timeZonePropString);

	expect(timeZoneProp.start.value).toStrictEqual(new Date("1970-03-29T01:00:00Z"));
});

it("Resolves DTSTART with TZOFFSETFROM - STANDARD - gh#278", async () => {
	const timeZonePropString = icsTestData([
		"BEGIN:STANDARD",
		"TZOFFSETFROM:+0200",
		"TZOFFSETTO:+0100",
		"TZNAME:CET",
		"DTSTART:19701025T030000",
		"RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
		"END:STANDARD",
	]);

	const timeZoneProp = convertIcsTimezoneProp(undefined, timeZonePropString);

	expect(timeZoneProp.start.value).toStrictEqual(new Date("1970-10-25T01:00:00Z"));
});

it("Reads TZOFFSETFROM with parameters and in lower case - gh#278", async () => {
	const timeZonePropString = icsTestData([
		"BEGIN:DAYLIGHT",
		"DTSTART:19700329T020000",
		"tzoffsetfrom;X-FOO=1:+0100",
		"TZOFFSETTO;X-FOO=1:+0200",
		"END:DAYLIGHT",
	]);

	const timeZoneProp = convertIcsTimezoneProp(undefined, timeZonePropString);

	expect(timeZoneProp.start.value).toStrictEqual(new Date("1970-03-29T01:00:00Z"));
	expect(timeZoneProp.offsetFrom?.value).toBe("+0100");
	expect(timeZoneProp.offsetTo?.value).toBe("+0200");
});

it("Does not throw without TZOFFSETTO - gh#278", async () => {
	const timeZonePropString = icsTestData([
		"BEGIN:DAYLIGHT",
		"DTSTART:19700329T020000",
		"TZOFFSETFROM:+0100",
		"END:DAYLIGHT",
	]);

	const timeZoneProp = convertIcsTimezoneProp(undefined, timeZonePropString);

	expect(timeZoneProp.start.value).toStrictEqual(new Date("1970-03-29T01:00:00Z"));
});

it("Throws a clear error without TZOFFSETFROM - gh#278", async () => {
	const timeZonePropString = icsTestData([
		"BEGIN:DAYLIGHT",
		"DTSTART:19700329T020000",
		"TZOFFSETTO:+0200",
		"END:DAYLIGHT",
	]);

	expect(() =>
		convertIcsTimezoneProp(undefined, timeZonePropString),
	).toThrow(/Missing TZOFFSETFROM in DAYLIGHT/);
});

it("Throws a clear error for an invalid TZOFFSETFROM - gh#278", async () => {
	const timeZonePropString = icsTestData([
		"BEGIN:DAYLIGHT",
		"DTSTART:19700329T020000",
		"TZOFFSETFROM:abc",
		"TZOFFSETTO:+0200",
		"END:DAYLIGHT",
	]);

	expect(() =>
		convertIcsTimezoneProp(undefined, timeZonePropString),
	).toThrow(/Invalid TZOFFSETFROM "abc"/);
});
