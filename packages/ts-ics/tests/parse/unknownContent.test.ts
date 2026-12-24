import { convertIcsAlarm } from "@/lib/parse/components/alarm";
import { convertIcsCalendar } from "@/lib/parse/components/calendar";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsFreeBusy } from "@/lib/parse/components/freebusy";
import { icsTestData } from "../utils";

// #285: unknown IANA/X- properties, components and parameters are kept.

const eventLines = (lines: string[]) =>
	icsTestData([
		"BEGIN:VEVENT",
		"UID:abc@example.com",
		"DTSTAMP:20250101T090000Z",
		"DTSTART:20250101T100000Z",
		...lines,
		"END:VEVENT",
	]);

describe("X- properties", () => {
	it("Keeps them without a nonStandard option", () => {
		const event = convertIcsEvent(undefined, eventLines(["X-FOO-BAR:baz"]));

		expect(event.nonStandard).toEqual({
			fooBar: [{ name: "X-FOO-BAR", value: "baz" }],
		});
	});

	it("Keeps every occurrence with its parameters", () => {
		const event = convertIcsEvent(
			undefined,
			eventLines(["X-FOO:a", 'X-FOO;X-LABEL="b,c";LANGUAGE=de:b']),
		);

		expect(event.nonStandard?.foo).toEqual([
			{ name: "X-FOO", value: "a" },
			{ name: "X-FOO", value: "b", options: { "X-LABEL": "b,c", LANGUAGE: "de" } },
		]);
	});

	it("Converts configured ones and keeps the others", () => {
		const event = convertIcsEvent<{ count: number }>(
			undefined,
			eventLines(["X-COUNT:5", "X-OTHER:x"]),
			{
				nonStandard: {
					count: { name: "X-COUNT", convert: ({ line }) => Number(line.value) },
				},
			},
		);

		expect(event.nonStandard).toEqual({
			count: 5,
			other: [{ name: "X-OTHER", value: "x" }],
		});
	});

	it("Does not set nonStandard without X- properties", () => {
		const event = convertIcsEvent(undefined, eventLines([]));

		expect(event).not.toHaveProperty("nonStandard");
		expect(event).not.toHaveProperty("iana");
		expect(event).not.toHaveProperty("unknownComponents");
	});

	it("Keeps typed X- properties out of nonStandard", () => {
		const calendar = convertIcsCalendar(
			undefined,
			icsTestData([
				"BEGIN:VCALENDAR",
				"VERSION:2.0",
				"PRODID:test",
				"X-WR-CALNAME:Name",
				"END:VCALENDAR",
			]),
		);

		expect(calendar.names).toEqual([{ value: "Name" }]);
		expect(calendar.nonStandard).toBeUndefined();
	});
});

describe("IANA properties", () => {
	it("Keeps properties without a typed field by name", () => {
		const event = convertIcsEvent(
			undefined,
			eventLines([
				"STRUCTURED-DATA;VALUE=URI;FMTTYPE=application/ld+json:https://example.com/a",
				"STRUCTURED-DATA;VALUE=URI:https://example.com/b",
				"BUSYTYPE:BUSY",
			]),
		);

		expect(event.iana).toEqual({
			"STRUCTURED-DATA": [
				{
					value: "https://example.com/a",
					options: { VALUE: "URI", FMTTYPE: "application/ld+json" },
				},
				{ value: "https://example.com/b", options: { VALUE: "URI" } },
			],
			BUSYTYPE: [{ value: "BUSY" }],
		});
	});

	it("Keeps IANA properties of a calendar", () => {
		const calendar = convertIcsCalendar(
			undefined,
			icsTestData([
				"BEGIN:VCALENDAR",
				"VERSION:2.0",
				"PRODID:test",
				"BUSYTYPE:BUSY",
				"END:VCALENDAR",
			]),
		);

		expect(calendar.iana).toEqual({ BUSYTYPE: [{ value: "BUSY" }] });
	});
});

describe("Unknown components", () => {
	it("Keeps IANA and X- components with their content", () => {
		const calendar = convertIcsCalendar(
			undefined,
			icsTestData([
				"BEGIN:VCALENDAR",
				"VERSION:2.0",
				"PRODID:test",
				"BEGIN:VAVAILABILITY",
				"UID:avail@example.com",
				"BEGIN:AVAILABLE",
				"DTSTART:20250101T090000Z",
				"END:AVAILABLE",
				"END:VAVAILABILITY",
				"BEGIN:VEVENT",
				"UID:abc@example.com",
				"DTSTAMP:20250101T090000Z",
				"DTSTART:20250101T100000Z",
				"BEGIN:X-FOO",
				"X-BAR;X-P=1:baz",
				"END:X-FOO",
				"END:VEVENT",
				"END:VCALENDAR",
			]),
		);

		expect(calendar.unknownComponents).toEqual([
			{
				name: "VAVAILABILITY",
				properties: [{ name: "UID", value: "avail@example.com" }],
				components: [
					{
						name: "AVAILABLE",
						properties: [{ name: "DTSTART", value: "20250101T090000Z" }],
						components: [],
					},
				],
			},
		]);
		expect(calendar.events?.[0].unknownComponents).toEqual([
			{
				name: "X-FOO",
				properties: [{ name: "X-BAR", value: "baz", options: { "X-P": "1" } }],
				components: [],
			},
		]);
	});

	it("Does not keep known components as unknown", () => {
		const calendar = convertIcsCalendar(
			undefined,
			icsTestData([
				"BEGIN:VCALENDAR",
				"VERSION:2.0",
				"PRODID:test",
				"BEGIN:VEVENT",
				"UID:abc@example.com",
				"DTSTAMP:20250101T090000Z",
				"DTSTART:20250101T100000Z",
				"BEGIN:VALARM",
				"ACTION:DISPLAY",
				"TRIGGER:-PT5M",
				"END:VALARM",
				"END:VEVENT",
				"END:VCALENDAR",
			]),
		);

		expect(calendar.unknownComponents).toBeUndefined();
		expect(calendar.events?.[0].unknownComponents).toBeUndefined();
	});
});

describe("Other parameters on values", () => {
	it("Keeps them on attendee and organizer", () => {
		const event = convertIcsEvent(
			undefined,
			eventLines([
				"ORGANIZER;CN=Jane;X-ORG=1;SCHEDULE-AGENT=CLIENT:mailto:jane@example.com",
				'ATTENDEE;CN=John;X-NUM-GUESTS=0;EMAIL="john@example.com":mailto:john@example.com',
			]),
		);

		expect(event.organizer).toEqual({
			name: "Jane",
			uri: "mailto:jane@example.com",
			nonStandard: { "X-ORG": "1" },
			iana: { "SCHEDULE-AGENT": "CLIENT" },
		});
		expect(event.attendees?.[0]).toMatchObject({
			name: "John",
			uri: "mailto:john@example.com",
			nonStandard: { "X-NUM-GUESTS": "0" },
			iana: { EMAIL: "john@example.com" },
		});
	});

	it("Keeps them on date objects and exception dates", () => {
		const event = convertIcsEvent(
			undefined,
			eventLines([
				"DTEND;X-SRC=a;VALUE=DATE-TIME:20250101T110000Z",
				"EXDATE;X-SRC=b:20250102T100000Z,20250103T100000Z",
			]),
		);

		expect(event.end?.nonStandard).toEqual({ "X-SRC": "a" });
		expect(event.exceptionDates?.map((d) => d.nonStandard)).toEqual([
			{ "X-SRC": "b" },
			{ "X-SRC": "b" },
		]);
	});

	it("Keeps them on the recurrence ID, not on its date", () => {
		const event = convertIcsEvent(
			undefined,
			eventLines(["RECURRENCE-ID;RANGE=THISANDFUTURE;X-A=1:20250101T100000Z"]),
		);

		expect(event.recurrenceId).toEqual({
			range: "THISANDFUTURE",
			value: { date: new Date("2025-01-01T10:00:00Z"), type: "DATE-TIME" },
			nonStandard: { "X-A": "1" },
		});
	});

	it("Keeps them on triggers and attachments", () => {
		const alarm = convertIcsAlarm(
			undefined,
			icsTestData([
				"BEGIN:VALARM",
				"ACTION:AUDIO",
				"TRIGGER;VALUE=DATE-TIME;X-A=1:20250101T100000Z",
				"ATTACH;FMTTYPE=audio/basic;X-APPLE-FILENAME=a.wav:https://example.com/a",
				"END:VALARM",
			]),
		);

		expect(alarm.trigger).toEqual({
			type: "absolute",
			value: { date: new Date("2025-01-01T10:00:00Z"), type: "DATE-TIME" },
			nonStandard: { "X-A": "1" },
		});
		expect(alarm.attachments?.[0]).toEqual({
			type: "uri",
			url: "https://example.com/a",
			formatType: "audio/basic",
			nonStandard: { "X-APPLE-FILENAME": "a.wav" },
		});

		const relative = convertIcsAlarm(
			undefined,
			icsTestData([
				"BEGIN:VALARM",
				"ACTION:DISPLAY",
				"TRIGGER;RELATED=END;X-B=2:-PT5M",
				"END:VALARM",
			]),
		);

		expect(relative.trigger).toMatchObject({
			type: "relative",
			options: { related: "END" },
			nonStandard: { "X-B": "2" },
		});
	});

	it("Keeps them on free/busy times", () => {
		const freeBusy = convertIcsFreeBusy(
			undefined,
			icsTestData([
				"BEGIN:VFREEBUSY",
				"UID:fb@example.com",
				"DTSTAMP:20250101T090000Z",
				"FREEBUSY;FBTYPE=BUSY;X-SRC=cal:20250101T100000Z/PT1H",
				"END:VFREEBUSY",
			]),
		);

		expect(freeBusy.freeBusy?.[0]).toMatchObject({
			type: "BUSY",
			nonStandard: { "X-SRC": "cal" },
		});
	});
});
