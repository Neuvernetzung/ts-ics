import { generateIcsEvent } from "@/lib/generate/components/event";
import { generateIcsFreeBusy } from "@/lib/generate/components/freebusy";
import { generateIcsFloat } from "@/lib/generate/values/float";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsFreeBusy } from "@/lib/parse/components/freebusy";
import { convertIcsTodo } from "@/lib/parse/components/todo";
import type { IcsEvent } from "@/types";
import { icsTestData } from "../utils";

// #291: value types of GEO, PRIORITY, the extensible enums and attendee parameters.

const unfold = (ics: string) => ics.replace(/\r\n /g, "");

const eventLines = (lines: string[]) =>
	icsTestData([
		"BEGIN:VEVENT",
		"UID:abc@example.com",
		"DTSTAMP:20250101T090000Z",
		"DTSTART:20250101T100000Z",
		...lines,
		"END:VEVENT",
	]);

const date = new Date("2025-01-01T10:00:00Z");

const baseEvent: IcsEvent = {
	uid: { value: "abc@example.com" },
	stamp: { date },
	start: { date },
};

describe("GEO (RFC 5545 §3.8.1.6)", () => {
	it("Parses latitude and longitude as numbers", () => {
		const event = convertIcsEvent(
			undefined,
			eventLines(["GEO:37.386013;-122.082932"]),
		);
		expect(event.geo).toEqual({ value: { lat: 37.386013, lon: -122.082932 } });
	});

	it("Parses FLOATs with a sign and without a fraction", () => {
		const event = convertIcsEvent(undefined, eventLines(["GEO:+48;-2.5"]));
		expect(event.geo?.value).toEqual({ lat: 48, lon: -2.5 });
	});

	it.each(["37.386013", "a;b", "1;2;3", "1e5;2", ";2"])(
		"Gives NaN for an invalid value %s",
		(value) => {
			const event = convertIcsEvent(undefined, eventLines([`GEO:${value}`]));
			const geo = event.geo?.value;
			expect(Number.isNaN(geo?.lat) || Number.isNaN(geo?.lon)).toBe(true);
		},
	);

	it("Generates latitude;longitude", () => {
		const ics = generateIcsEvent({
			...baseEvent,
			geo: { value: { lat: 37.386013, lon: -122.082932 } },
		});
		expect(ics).toContain("GEO:37.386013;-122.082932\r\n");
	});

	it("Round trips", () => {
		const ics = generateIcsEvent({
			...baseEvent,
			geo: { value: { lat: -33.8688, lon: 151.2093 }, nonStandard: { "X-A": "1" } },
		});
		expect(convertIcsEvent(undefined, ics).geo).toEqual({
			value: { lat: -33.8688, lon: 151.2093 },
			nonStandard: { "X-A": "1" },
		});
	});

	it("Never writes FLOATs in exponent notation", () => {
		expect(generateIcsFloat(1e-7)).toBe("0.0000001");
		expect(generateIcsFloat(-1.5e-7)).toBe("-0.00000015");
		expect(generateIcsFloat(1.5e21)).toBe("1500000000000000000000");
		expect(generateIcsFloat(12.5)).toBe("12.5");
		expect(generateIcsFloat(-3)).toBe("-3");
	});
});

describe("PRIORITY (RFC 5545 §3.8.1.9)", () => {
	it("Parses an INTEGER", () => {
		const event = convertIcsEvent(undefined, eventLines(["PRIORITY:2"]));
		expect(event.priority).toEqual({ value: 2 });

		const todo = convertIcsTodo(
			undefined,
			icsTestData([
				"BEGIN:VTODO",
				"UID:abc@example.com",
				"DTSTAMP:20250101T090000Z",
				"PRIORITY:9",
				"END:VTODO",
			]),
		);
		expect(todo.priority).toEqual({ value: 9 });
	});

	it("Generates an INTEGER", () => {
		const ics = generateIcsEvent({ ...baseEvent, priority: { value: 5 } });
		expect(ics).toContain("PRIORITY:5\r\n");
	});
});

describe("CLASS (RFC 5545 §3.8.1.3)", () => {
	it.each([
		["PUBLIC", "PUBLIC"],
		["private", "PRIVATE"],
		["x-internal", "X-INTERNAL"],
		["SECRET", "SECRET"],
	])("Parses %s as %s", (value, expected) => {
		const event = convertIcsEvent(undefined, eventLines([`CLASS:${value}`]));
		expect(event.class?.value).toBe(expected);
	});

	it("Generates other values as they are", () => {
		const ics = generateIcsEvent({ ...baseEvent, class: { value: "X-INTERNAL" } });
		expect(ics).toContain("CLASS:X-INTERNAL\r\n");
	});
});

describe("Attendee and organizer parameters", () => {
	it("Upper-cases ROLE, PARTSTAT and CUTYPE and keeps other values", () => {
		const event = convertIcsEvent(
			undefined,
			eventLines([
				"ATTENDEE;ROLE=chair;PARTSTAT=in-process;CUTYPE=room:mailto:a@example.com",
				"ATTENDEE;ROLE=X-OBSERVER;PARTSTAT=X-MAYBE;CUTYPE=X-VEHICLE:mailto:b@example.com",
			]),
		);

		expect(event.attendees?.[0]).toMatchObject({
			role: "CHAIR",
			partstat: "IN-PROCESS",
			cutype: "ROOM",
		});
		expect(event.attendees?.[1]).toMatchObject({
			role: "X-OBSERVER",
			partstat: "X-MAYBE",
			cutype: "X-VEHICLE",
		});
	});

	it("Parses LANGUAGE on ATTENDEE and ORGANIZER", () => {
		const event = convertIcsEvent(
			undefined,
			eventLines([
				"ORGANIZER;CN=Jane;LANGUAGE=de:mailto:jane@example.com",
				"ATTENDEE;CN=John;LANGUAGE=en-US:mailto:john@example.com",
			]),
		);

		expect(event.organizer).toEqual({
			name: "Jane",
			uri: "mailto:jane@example.com",
			language: "de",
		});
		expect(event.attendees?.[0].language).toBe("en-US");
		expect(event.attendees?.[0].iana).toBeUndefined();
	});

	it("Round trips LANGUAGE, DELEGATED-TO and DELEGATED-FROM", () => {
		const ics = unfold(
			generateIcsEvent({
				...baseEvent,
				organizer: { uri: "mailto:jane@example.com", name: "Jane", language: "de" },
				attendees: [
					{
						uri: "mailto:john@example.com",
						name: "John",
						language: "en",
						delegatedTo: ["mailto:a@example.com", "mailto:b@example.com"],
						delegatedFrom: ["mailto:c@example.com"],
					},
				],
			}),
		);

		expect(ics).toContain("ORGANIZER;CN=Jane;LANGUAGE=de:mailto:jane@example.com");
		expect(ics).toContain(
			'ATTENDEE;DELEGATED-FROM="mailto:c@example.com";DELEGATED-TO="mailto:a@example.com","mailto:b@example.com";CN=John;LANGUAGE=en:mailto:john@example.com',
		);

		const event = convertIcsEvent(undefined, ics);
		expect(event.organizer?.language).toBe("de");
		expect(event.attendees?.[0]).toMatchObject({
			language: "en",
			delegatedTo: ["mailto:a@example.com", "mailto:b@example.com"],
			delegatedFrom: ["mailto:c@example.com"],
		});
	});
});

describe("FBTYPE (RFC 5545 §3.2.9)", () => {
	it("Upper-cases and keeps other types", () => {
		const freeBusy = convertIcsFreeBusy(
			undefined,
			icsTestData([
				"BEGIN:VFREEBUSY",
				"UID:abc@example.com",
				"DTSTAMP:20250101T090000Z",
				"FREEBUSY;FBTYPE=busy-tentative:20250101T100000Z/PT1H",
				"FREEBUSY;FBTYPE=X-OUT-OF-OFFICE:20250102T100000Z/PT1H",
				"END:VFREEBUSY",
			]),
		);

		expect(freeBusy.freeBusy?.map((f) => f.type)).toEqual([
			"BUSY-TENTATIVE",
			"X-OUT-OF-OFFICE",
		]);

		const ics = generateIcsFreeBusy(freeBusy);
		expect(ics).toContain("FREEBUSY;FBTYPE=X-OUT-OF-OFFICE:20250102T100000Z/PT1H");
	});
});
