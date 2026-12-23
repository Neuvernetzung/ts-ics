import {
	generateIcsCalendar,
	generateIcsEvent,
	generateIcsFreeBusy,
	generateIcsJournal,
	generateIcsTodo,
} from "@/lib";
import { convertIcsCalendar } from "@/lib/parse/components/calendar";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsFreeBusy } from "@/lib/parse/components/freebusy";
import { convertIcsJournal } from "@/lib/parse/components/journal";
import { convertIcsTodo } from "@/lib/parse/components/todo";
import {
	calendarMethods,
	type IcsCalendar,
	type IcsEvent,
	type IcsFreeBusy,
	type IcsJournal,
	type IcsTodo,
} from "@/types";
import { icsTestData } from "../utils";

// #287: CONTACT, RESOURCES, RELATED-TO, REQUEST-STATUS, CALSCALE and every METHOD of RFC 5546.

const date = new Date("2025-01-01T10:00:00Z");

const lines = (ics: string, name: string) =>
	ics
		.replace(/\r\n[ \t]/g, "")
		.split("\r\n")
		.filter((line) => line.startsWith(`${name}:`) || line.startsWith(`${name};`));

const componentLines = (name: string, properties: string[]) =>
	icsTestData([
		`BEGIN:${name}`,
		"UID:1",
		"DTSTAMP:20250101T090000Z",
		"DTSTART:20250101T090000Z",
		...properties,
		`END:${name}`,
	]);

const contactLines = [
	"CONTACT:Jim Dolittle\\, ABC Industries\\, +1-919-555-1234",
	'CONTACT;ALTREP="ldap://example.com:6666/o=ABC%20Industries";LANGUAGE=en:Jim',
];

const contacts = [
	{ value: "Jim Dolittle, ABC Industries, +1-919-555-1234" },
	{
		value: "Jim",
		altRep: "ldap://example.com:6666/o=ABC%20Industries",
		language: "en",
	},
];

const relatedToLines = [
	"RELATED-TO:jsmith.part7.19960817T083000.xyzMail@example.com",
	"RELATED-TO;RELTYPE=sibling:19960401-080045-4000F192713-0052@example.com",
	"RELATED-TO;RELTYPE=X-CUSTOM;X-A=1:other@example.com",
];

const relatedTo = [
	{ value: "jsmith.part7.19960817T083000.xyzMail@example.com" },
	{
		value: "19960401-080045-4000F192713-0052@example.com",
		relationType: "SIBLING",
	},
	{
		value: "other@example.com",
		relationType: "X-CUSTOM",
		nonStandard: { "X-A": "1" },
	},
];

const requestStatusLines = [
	"REQUEST-STATUS:2.0;Success",
	"REQUEST-STATUS:3.7;Invalid calendar user;ATTENDEE:mailto:jsmith@example.com",
	"REQUEST-STATUS;LANGUAGE=de:3.1;Ungültiger Wert\\; siehe Daten;DTSTART:96-Apr-01",
];

const requestStatuses = [
	{ value: { code: "2.0", description: "Success" } },
	{
		value: {
			code: "3.7",
			description: "Invalid calendar user",
			data: "ATTENDEE:mailto:jsmith@example.com",
		},
	},
	{
		value: {
			code: "3.1",
			description: "Ungültiger Wert; siehe Daten",
			data: "DTSTART:96-Apr-01",
		},
		language: "de",
	},
];

const resourcesLines = [
	"RESOURCES:EASEL,PROJECTOR,VCR",
	'RESOURCES;LANGUAGE=fr;ALTREP="https://example.com/r":Nettoyeur\\, grand',
];

const resources = [
	{ value: ["EASEL", "PROJECTOR", "VCR"] },
	{
		value: ["Nettoyeur, grand"],
		language: "fr",
		altRep: "https://example.com/r",
	},
];

describe("Parse", () => {
	it("Reads every CONTACT, RELATED-TO and REQUEST-STATUS of VEVENT, VTODO and VJOURNAL", () => {
		for (const [name, convert] of [
			["VEVENT", convertIcsEvent],
			["VTODO", convertIcsTodo],
			["VJOURNAL", convertIcsJournal],
		] as const) {
			const component = convert(
				undefined,
				componentLines(name, [
					...contactLines,
					...relatedToLines,
					...requestStatusLines,
				]),
			);

			expect(component.contacts).toEqual(contacts);
			expect(component.relatedTo).toEqual(relatedTo);
			expect(component.requestStatuses).toEqual(requestStatuses);
			expect(component.iana).toBeUndefined();
		}
	});

	it("Reads every RESOURCES line of VEVENT and VTODO", () => {
		for (const [name, convert] of [
			["VEVENT", convertIcsEvent],
			["VTODO", convertIcsTodo],
		] as const) {
			const component = convert(undefined, componentLines(name, resourcesLines));

			expect(component.resources).toEqual(resources);
		}
	});

	it("Reads CONTACT and REQUEST-STATUS of VFREEBUSY", () => {
		const freeBusy = convertIcsFreeBusy(
			undefined,
			componentLines("VFREEBUSY", [contactLines[1], ...requestStatusLines]),
		);

		expect(freeBusy.contact).toEqual(contacts[1]);
		expect(freeBusy.requestStatuses).toEqual(requestStatuses);
	});

	it("Keeps further SEMICOLONs of a REQUEST-STATUS in its data", () => {
		const event = convertIcsEvent(
			undefined,
			componentLines("VEVENT", ["REQUEST-STATUS:3.1;Invalid;a;b"]),
		);

		expect(event.requestStatuses).toEqual([
			{ value: { code: "3.1", description: "Invalid", data: "a;b" } },
		]);
	});

	it("Reads CALSCALE and METHOD of a calendar", () => {
		const calendar = convertIcsCalendar(
			undefined,
			icsTestData([
				"BEGIN:VCALENDAR",
				"VERSION:2.0",
				"PRODID:test",
				"CALSCALE:GREGORIAN",
				"METHOD:REQUEST",
				"END:VCALENDAR",
			]),
		);

		expect(calendar.calendarScale).toEqual({ value: "GREGORIAN" });
		expect(calendar.method).toEqual({ value: "REQUEST" });
		expect(calendar.iana).toBeUndefined();
	});

	it("Lists every METHOD of RFC 5546", () => {
		expect(calendarMethods).toEqual([
			"PUBLISH",
			"REQUEST",
			"REPLY",
			"ADD",
			"CANCEL",
			"REFRESH",
			"COUNTER",
			"DECLINECOUNTER",
		]);
	});
});

describe("Generate", () => {
	it("Writes one line per CONTACT, RELATED-TO, REQUEST-STATUS and RESOURCES", () => {
		const event: IcsEvent = {
			uid: { value: "1" },
			stamp: { date },
			start: { date },
			duration: { hours: 1 },
			summary: { value: "Event" },
			contacts,
			relatedTo,
			requestStatuses,
			resources,
		};
		const todo: IcsTodo = {
			uid: { value: "1" },
			stamp: { date },
			contacts,
			relatedTo,
			requestStatuses,
			resources,
		};
		const journal: IcsJournal = {
			uid: { value: "1" },
			stamp: { date },
			contacts,
			relatedTo,
			requestStatuses,
		};

		const expectedContacts = [
			"CONTACT:Jim Dolittle\\, ABC Industries\\, +1-919-555-1234",
			'CONTACT;ALTREP="ldap://example.com:6666/o=ABC%20Industries";LANGUAGE=en:Jim',
		];
		const expectedRelatedTo = [
			"RELATED-TO:jsmith.part7.19960817T083000.xyzMail@example.com",
			"RELATED-TO;RELTYPE=SIBLING:19960401-080045-4000F192713-0052@example.com",
			"RELATED-TO;RELTYPE=X-CUSTOM;X-A=1:other@example.com",
		];
		const expectedRequestStatuses = [
			"REQUEST-STATUS:2.0;Success",
			"REQUEST-STATUS:3.7;Invalid calendar user;ATTENDEE:mailto:jsmith@example.com",
			"REQUEST-STATUS;LANGUAGE=de:3.1;Ungültiger Wert\\; siehe Daten;DTSTART:96-Apr-01",
		];
		const expectedResources = [
			"RESOURCES:EASEL,PROJECTOR,VCR",
			'RESOURCES;ALTREP="https://example.com/r";LANGUAGE=fr:Nettoyeur\\, grand',
		];

		for (const ics of [
			generateIcsEvent(event),
			generateIcsTodo(todo),
			generateIcsJournal(journal),
		]) {
			expect(lines(ics, "CONTACT")).toEqual(expectedContacts);
			expect(lines(ics, "RELATED-TO")).toEqual(expectedRelatedTo);
			expect(lines(ics, "REQUEST-STATUS")).toEqual(expectedRequestStatuses);
		}

		expect(lines(generateIcsEvent(event), "RESOURCES")).toEqual(
			expectedResources,
		);
		expect(lines(generateIcsTodo(todo), "RESOURCES")).toEqual(
			expectedResources,
		);
	});

	it("Writes CONTACT and REQUEST-STATUS of VFREEBUSY", () => {
		const freeBusy: IcsFreeBusy = {
			uid: { value: "1" },
			stamp: { date },
			contact: { value: "Jim" },
			requestStatuses: [requestStatuses[0]],
		};

		const ics = generateIcsFreeBusy(freeBusy);

		expect(lines(ics, "CONTACT")).toEqual(["CONTACT:Jim"]);
		expect(lines(ics, "REQUEST-STATUS")).toEqual(["REQUEST-STATUS:2.0;Success"]);
	});

	it("Writes CALSCALE and METHOD of a calendar", () => {
		const calendar: IcsCalendar = {
			version: { value: "2.0" },
			prodId: { value: "test" },
			calendarScale: { value: "GREGORIAN" },
			method: { value: "CANCEL" },
		};

		const ics = generateIcsCalendar(calendar);

		expect(lines(ics, "CALSCALE")).toEqual(["CALSCALE:GREGORIAN"]);
		expect(lines(ics, "METHOD")).toEqual(["METHOD:CANCEL"]);
	});
});

describe("Round trip", () => {
	it("Keeps the new properties through generate and parse", () => {
		const ics = icsTestData([
			"BEGIN:VCALENDAR",
			"VERSION:2.0",
			"PRODID:test",
			"CALSCALE:GREGORIAN",
			"METHOD:X-CUSTOM",
			"BEGIN:VEVENT",
			"UID:1",
			"DTSTAMP:20250101T090000Z",
			"DTSTART:20250101T090000Z",
			"DURATION:PT1H",
			"SUMMARY:Event",
			...contactLines,
			...relatedToLines,
			...requestStatusLines,
			...resourcesLines,
			"END:VEVENT",
			"END:VCALENDAR",
		]);

		const parsed = convertIcsCalendar(undefined, ics);
		const generated = generateIcsCalendar(parsed);

		expect(convertIcsCalendar(undefined, generated)).toEqual(parsed);
		expect(parsed.method).toEqual({ value: "X-CUSTOM" });
	});
});
