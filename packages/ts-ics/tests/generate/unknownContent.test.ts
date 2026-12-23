import { generateIcsCalendar } from "@/lib/generate/components/calendar";
import { generateIcsEvent } from "@/lib/generate/components/event";
import { generateIcsAlarm } from "@/lib/generate/components/alarm";
import type { IcsAlarm, IcsEvent } from "@/types";

// #285: unknown IANA/X- properties, components and parameters are generated again.

const date = new Date("2025-01-01T10:00:00Z");

const baseEvent: IcsEvent = {
	uid: { value: "abc@example.com" },
	summary: { value: "Test" },
	stamp: { date },
	start: { date },
	duration: { hours: 1 },
};

const unfold = (ics: string) => ics.replace(/\r\n /g, "");

it("Generates kept X- properties with their name and parameters", () => {
	const ics = generateIcsEvent({
		...baseEvent,
		nonStandard: {
			foo: [
				{ name: "X-FOO", value: "a" },
				{ name: "X-FOO", value: "b", options: { "X-LABEL": "b,c" } },
			],
			isCustomer: "yes",
		},
	});

	expect(ics).toContain("X-FOO:a\r\n");
	expect(ics).toContain('X-FOO;X-LABEL="b,c":b\r\n');
	expect(ics).toContain("X-IS-CUSTOMER:yes\r\n");
});

it("Generates IANA properties and unknown components", () => {
	const ics = generateIcsEvent({
		...baseEvent,
		iana: {
			"STRUCTURED-DATA": [
				{ value: "https://example.com/a", options: { VALUE: "URI", FMTTYPE: "application/ld+json" } },
			],
		},
		unknownComponents: [
			{
				name: "X-FOO",
				properties: [{ name: "X-BAR", value: "baz", options: { "X-P": "1" } }],
				components: [{ name: "X-INNER", properties: [], components: [] }],
			},
		],
	});

	expect(ics).toContain(
		"STRUCTURED-DATA;VALUE=URI;FMTTYPE=application/ld+json:https://example.com/a\r\n",
	);
	expect(ics).toContain(
		"BEGIN:X-FOO\r\nX-BAR;X-P=1:baz\r\nBEGIN:X-INNER\r\nEND:X-INNER\r\nEND:X-FOO\r\nEND:VEVENT\r\n",
	);
});

it("Generates unknown components of a calendar", () => {
	const ics = generateIcsCalendar({
		version: { value: "2.0" },
		prodId: { value: "test" },
		unknownComponents: [
			{
				name: "VAVAILABILITY",
				properties: [{ name: "UID", value: "a" }],
				components: [],
			},
		],
	});

	expect(ics).toContain("BEGIN:VAVAILABILITY\r\nUID:a\r\nEND:VAVAILABILITY\r\n");
});

it("Rejects invalid names of kept content", () => {
	expect(() =>
		generateIcsEvent({
			...baseEvent,
			iana: { "BAD:NAME": [{ value: "x" }] },
		}),
	).toThrow();
	expect(() =>
		generateIcsEvent({
			...baseEvent,
			unknownComponents: [
				{ name: "X-FOO\r\nBEGIN:VEVENT", properties: [], components: [] },
			],
		}),
	).toThrow();
});

it("Generates other parameters of values", () => {
	const ics = unfold(
		generateIcsEvent({
			...baseEvent,
			start: { date, nonStandard: { "X-SRC": "a" } },
			organizer: {
				uri: "mailto:jane@example.com",
				iana: { "SCHEDULE-AGENT": "CLIENT" },
			},
			attendees: [
				{
					uri: "mailto:john@example.com",
					nonStandard: { "X-NUM-GUESTS": "0" },
					iana: { EMAIL: "john@example.com" },
				},
			],
			recurrenceId: {
				value: { date },
				range: "THISANDFUTURE",
				nonStandard: { "X-A": "1" },
			},
		}),
	);

	expect(ics).toContain("DTSTART;X-SRC=a:20250101T100000Z");
	expect(ics).toContain("ORGANIZER;SCHEDULE-AGENT=CLIENT:mailto:jane@example.com");
	expect(ics).toContain(
		"ATTENDEE;EMAIL=john@example.com;X-NUM-GUESTS=0:mailto:john@example.com",
	);
	expect(ics).toContain(
		"RECURRENCE-ID;RANGE=THISANDFUTURE;X-A=1:20250101T100000Z",
	);
});

it("Generates other parameters of triggers and attachments", () => {
	const alarm: IcsAlarm = {
		action: { value: "AUDIO" },
		trigger: {
			type: "absolute",
			value: { date },
			nonStandard: { "X-A": "1" },
		},
		attachments: [
			{
				type: "uri",
				url: "https://example.com/a",
				nonStandard: { "X-APPLE-FILENAME": "a.wav" },
			},
		],
	};

	const ics = unfold(generateIcsAlarm(alarm));

	expect(ics).toContain("TRIGGER;VALUE=DATE-TIME;X-A=1:20250101T100000Z");
	expect(ics).toContain(
		'ATTACH;X-APPLE-FILENAME=a.wav:https://example.com/a',
	);
});
