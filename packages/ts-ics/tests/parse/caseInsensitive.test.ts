import { convertIcsCalendar } from "@/lib/parse/components/calendar";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { splitLines } from "@/lib/parse/utils/splitLines";
import { icsTestData } from "../utils";

// RFC 5545 3.1: names are case-insensitive and may contain digits.

it("Treats lower-case and digit names as new content lines", () => {
	const lines = splitLines(
		icsTestData(["DTSTART:20250101T100000Z", "summary:hello", "X-ABC2:foo"]),
	);

	expect(lines).toEqual([
		"DTSTART:20250101T100000Z",
		"summary:hello",
		"X-ABC2:foo",
	]);
});

it("Keeps lenient continuation of non-property lines", () => {
	const lines = splitLines(
		icsTestData(["DESCRIPTION:Line one", "line two without colon"]),
	);

	expect(lines).toEqual(["DESCRIPTION:Line one\nline two without colon"]);
});

it("Parses lower-case and mixed-case property, parameter and component names", () => {
	const calendar = icsTestData([
		"begin:vcalendar",
		"Version:2.0",
		"prodid:-//Test//EN",
		"begin:vtimezone",
		"tzid:Europe/Berlin",
		"begin:standard",
		"dtstart:19701025T030000",
		"tzoffsetfrom:+0200",
		"tzoffsetto:+0100",
		"rrule:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
		"end:standard",
		"Begin:Daylight",
		"DtStart:19700329T020000",
		"TzOffsetFrom:+0100",
		"TzOffsetTo:+0200",
		"RRule:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
		"End:Daylight",
		"end:vtimezone",
		"Begin:VEvent",
		"uid:abc@example.com",
		"dtstamp:20250101T090000Z",
		"DTSTART;tzid=Europe/Berlin:20250101T100000",
		"DtEnd;TzId=Europe/Berlin:20250101T110000",
		"summary:hello",
		"Sequence:0",
		"X-ABC2:foo",
		"begin:valarm",
		"action:DISPLAY",
		"description:Reminder",
		"trigger:-PT15M",
		"end:valarm",
		"End:VEvent",
		"end:vcalendar",
	]);

	const parsed = convertIcsCalendar(undefined, calendar);

	expect(parsed.version?.value).toBe("2.0");
	expect(parsed.prodId?.value).toBe("-//Test//EN");
	expect(parsed.timezones?.[0].id?.value).toBe("Europe/Berlin");
	expect(parsed.timezones?.[0].props.map((p) => p.type).sort()).toEqual([
		"DAYLIGHT",
		"STANDARD",
	]);

	const event = parsed.events?.[0];
	expect(event?.uid?.value).toBe("abc@example.com");
	expect(event?.summary?.value).toBe("hello");
	expect(event?.sequence?.value).toBe(0);
	expect(event?.start.local?.timezone).toBe("Europe/Berlin");
	expect(event?.start.date.toISOString()).toBe("2025-01-01T09:00:00.000Z");
	expect(event?.end?.local?.timezone).toBe("Europe/Berlin");
	expect(event?.end?.date.toISOString()).toBe("2025-01-01T10:00:00.000Z");
	expect(event?.alarms?.[0].action?.value).toBe("DISPLAY");
});

it("Keeps digit names from corrupting the previous value", () => {
	const event = convertIcsEvent(
		undefined,
		icsTestData([
			"BEGIN:VEVENT",
			"UID:abc@example.com",
			"DTSTAMP:20250101T090000Z",
			"DTSTART:20250101T100000Z",
			"X-ABC2:foo",
			"END:VEVENT",
		]),
		{ nonStandard: {} },
	);

	expect(event.start.date.toISOString()).toBe("2025-01-01T10:00:00.000Z");
	expect(event.nonStandard).toEqual({ abc2: [{ name: "X-ABC2", value: "foo" }] });
});
