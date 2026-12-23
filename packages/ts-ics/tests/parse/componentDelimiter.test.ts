import { ICS_COMPONENTS } from "@/constants";
import { convertIcsCalendar } from "@/lib/parse/components/calendar";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { icsTestData } from "../utils";

// RFC 5545 3.1, 3.4, 3.6: BEGIN/END only delimit a component as their own
// content line. Inside a (TEXT) value they are plain text. #305

const payloads = ICS_COMPONENTS.flatMap((component) =>
	[component, component.toLowerCase()].flatMap((name) => [
		`Hallo END:${name} Welt`,
		`x BEGIN:${name} END:${name} y`,
		`BEGIN:${name}`,
		`END:${name}`,
	]),
);

const createCalendar = (value: string) =>
	icsTestData([
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Test//EN",
		"BEGIN:VEVENT",
		"UID:a",
		"DTSTAMP:20250101T090000Z",
		"DTSTART:20250101T100000Z",
		`SUMMARY:${value}`,
		`DESCRIPTION:${value}`,
		`X-TEST:${value}`,
		"DTEND:20250101T110000Z",
		"BEGIN:VALARM",
		"ACTION:DISPLAY",
		`DESCRIPTION:${value}`,
		"TRIGGER:-PT15M",
		"END:VALARM",
		"END:VEVENT",
		"BEGIN:VTODO",
		"UID:b",
		"DTSTAMP:20250101T090000Z",
		`SUMMARY:${value}`,
		"END:VTODO",
		"BEGIN:VJOURNAL",
		"UID:c",
		"DTSTAMP:20250101T090000Z",
		`SUMMARY:${value}`,
		"END:VJOURNAL",
		"END:VCALENDAR",
	]);

it.each(payloads)("Keeps component delimiters inside values: %s", (value) => {
	const calendar = convertIcsCalendar(undefined, createCalendar(value), {
		nonStandard: {},
	});

	expect(calendar.events).toHaveLength(1);
	const event = calendar.events?.[0];
	expect(event?.summary?.value).toBe(value);
	expect(event?.description?.value).toBe(value);
	expect(event?.nonStandard).toEqual({ test: [{ name: "X-TEST", value }] });
	expect(event?.end?.date.toISOString()).toBe("2025-01-01T11:00:00.000Z");
	expect(event?.alarms).toHaveLength(1);
	expect(event?.alarms?.[0].description?.value).toBe(value);
	expect(event?.alarms?.[0].trigger.type).toBe("relative");

	expect(calendar.todos).toHaveLength(1);
	expect(calendar.todos?.[0].summary?.value).toBe(value);
	expect(calendar.journals).toHaveLength(1);
	expect(calendar.journals?.[0].summary?.value).toBe(value);
	expect(calendar.timezones).toBeUndefined();
});

it("Does not truncate a value containing END:VEVENT", () => {
	const event = convertIcsEvent(
		undefined,
		icsTestData([
			"BEGIN:VEVENT",
			"UID:a",
			"DTSTAMP:20250101T090000Z",
			"DTSTART:20250101T100000Z",
			"SUMMARY:Hallo END:VEVENT Welt",
			"DTEND:20250101T110000Z",
			"END:VEVENT",
		]),
	);

	expect(event.summary?.value).toBe("Hallo END:VEVENT Welt");
	expect(event.end?.date.toISOString()).toBe("2025-01-01T11:00:00.000Z");
});

it("Does not treat a folded continuation as a delimiter", () => {
	const event = convertIcsEvent(
		undefined,
		icsTestData([
			"BEGIN:VEVENT",
			"UID:a",
			"DTSTAMP:20250101T090000Z",
			"DTSTART:20250101T100000Z",
			"SUMMARY:x",
			" END:VEVENT",
			"DTEND:20250101T110000Z",
			"END:VEVENT",
		]),
	);

	expect(event.summary?.value).toBe("xEND:VEVENT");
	expect(event.end?.date.toISOString()).toBe("2025-01-01T11:00:00.000Z");
});

it.each(["\n", "\r"])("Supports %j line breaks", (lineBreak) => {
	const calendar = convertIcsCalendar(
		undefined,
		[
			"BEGIN:VCALENDAR",
			"VERSION:2.0",
			"PRODID:-//Test//EN",
			"BEGIN:VEVENT",
			"UID:a",
			"DTSTAMP:20250101T090000Z",
			"DTSTART:20250101T100000Z",
			"SUMMARY:x BEGIN:VALARM END:VALARM y",
			"END:VEVENT",
			"END:VCALENDAR",
		].join(lineBreak),
	);

	expect(calendar.events?.[0].summary?.value).toBe("x BEGIN:VALARM END:VALARM y");
	expect(calendar.events?.[0].alarms).toBeUndefined();
});
