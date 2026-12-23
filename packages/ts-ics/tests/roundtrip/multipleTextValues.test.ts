import {
	generateIcsEvent,
	generateIcsFreeBusy,
	generateIcsJournal,
	generateIcsTimezone,
	generateIcsTodo,
} from "@/lib";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsFreeBusy } from "@/lib/parse/components/freebusy";
import { convertIcsJournal } from "@/lib/parse/components/journal";
import { convertIcsTimezone } from "@/lib/parse/components/timezone";
import { convertIcsTodo } from "@/lib/parse/components/todo";
import type {
	IcsEvent,
	IcsFreeBusy,
	IcsJournal,
	IcsTimezone,
	IcsTodo,
} from "@/types";
import { icsTestData } from "../utils";

// #200: COMMENT may occur more than once (RFC 5545 §3.8.1.4),
// DESCRIPTION more than once in VJOURNAL (RFC 5545 §3.8.1.5).

const date = new Date("2025-01-01T10:00:00Z");

const lines = (ics: string, name: string) =>
	ics.split("\r\n").filter((line) => line.startsWith(name));

describe("Parse", () => {
	it("Keeps every COMMENT in VEVENT, VTODO, VJOURNAL and VFREEBUSY", () => {
		const comments = ["COMMENT:First", "COMMENT;LANGUAGE=de:Zweiter"];
		const expected = [{ value: "First" }, { value: "Zweiter", language: "de" }];

		for (const [name, convert] of [
			["VEVENT", convertIcsEvent],
			["VTODO", convertIcsTodo],
			["VJOURNAL", convertIcsJournal],
			["VFREEBUSY", convertIcsFreeBusy],
		] as const) {
			const component = convert(
				undefined,
				icsTestData([
					`BEGIN:${name}`,
					"UID:1",
					"DTSTAMP:20250101T090000Z",
					"DTSTART:20250101T090000Z",
					...comments,
					`END:${name}`,
				]),
			);

			expect(component.comments).toEqual(expected);
		}
	});

	it("Keeps every COMMENT in STANDARD and DAYLIGHT", () => {
		const timezone = convertIcsTimezone(
			undefined,
			icsTestData([
				"BEGIN:VTIMEZONE",
				"TZID:Europe/Berlin",
				"BEGIN:STANDARD",
				"DTSTART:19701025T030000",
				"TZOFFSETFROM:+0200",
				"TZOFFSETTO:+0100",
				"COMMENT:First",
				"COMMENT:Second",
				"END:STANDARD",
				"END:VTIMEZONE",
			]),
		);

		expect(timezone.props[0].comments).toEqual([
			{ value: "First" },
			{ value: "Second" },
		]);
	});

	it("Keeps every DESCRIPTION in VJOURNAL", () => {
		const journal = convertIcsJournal(
			undefined,
			icsTestData([
				"BEGIN:VJOURNAL",
				"UID:1",
				"DTSTAMP:20250101T090000Z",
				"DESCRIPTION:Minutes",
				"DESCRIPTION;LANGUAGE=de:Protokoll",
				"END:VJOURNAL",
			]),
		);

		expect(journal.descriptions).toEqual([
			{ value: "Minutes" },
			{ value: "Protokoll", language: "de" },
		]);
	});
});

describe("Generate", () => {
	it("Writes one COMMENT line per comment", () => {
		const comments = [{ value: "First" }, { value: "Second", language: "de" }];

		const event: IcsEvent = {
			uid: { value: "1" },
			stamp: { date },
			start: { date },
			duration: { hours: 1 },
			summary: { value: "Event" },
			comments,
		};
		const todo: IcsTodo = { uid: { value: "1" }, stamp: { date }, comments };
		const journal: IcsJournal = { uid: { value: "1" }, stamp: { date }, comments };
		const freeBusy: IcsFreeBusy = { uid: { value: "1" }, stamp: { date }, comments };

		for (const ics of [
			generateIcsEvent(event),
			generateIcsTodo(todo),
			generateIcsJournal(journal),
			generateIcsFreeBusy(freeBusy),
		]) {
			expect(lines(ics, "COMMENT")).toEqual([
				"COMMENT:First",
				"COMMENT;LANGUAGE=de:Second",
			]);
		}
	});

	it("Writes one DESCRIPTION line per description in VJOURNAL", () => {
		const journal: IcsJournal = {
			uid: { value: "1" },
			stamp: { date },
			descriptions: [{ value: "Minutes" }, { value: "Protokoll" }],
		};

		expect(lines(generateIcsJournal(journal), "DESCRIPTION")).toEqual([
			"DESCRIPTION:Minutes",
			"DESCRIPTION:Protokoll",
		]);
	});

	it("Round trips comments of STANDARD and DAYLIGHT", () => {
		const timezone: IcsTimezone = {
			id: { value: "Europe/Berlin" },
			props: [
				{
					type: "STANDARD",
					start: { value: new Date("1970-10-25T03:00:00Z") },
					offsetFrom: { value: "+0200" },
					offsetTo: { value: "+0100" },
					comments: [{ value: "First" }, { value: "Second" }],
				},
			],
		};

		const parsed = convertIcsTimezone(undefined, generateIcsTimezone(timezone));

		expect(parsed.props[0].comments).toEqual([
			{ value: "First" },
			{ value: "Second" },
		]);
	});
});

describe("Generate objects of the old shape", () => {
	it("Writes a legacy `comment` before `comments`", () => {
		const event = {
			uid: { value: "1" },
			stamp: { date },
			start: { date },
			duration: { hours: 1 },
			summary: { value: "Event" },
			comment: { value: "Legacy" },
			comments: [{ value: "New" }],
		} as IcsEvent;

		expect(lines(generateIcsEvent(event), "COMMENT")).toEqual([
			"COMMENT:Legacy",
			"COMMENT:New",
		]);
	});

	it("Writes a legacy `comment` in every component", () => {
		const legacy = { comment: { value: "Legacy" } };

		for (const ics of [
			generateIcsTodo({ uid: { value: "1" }, stamp: { date }, ...legacy } as IcsTodo),
			generateIcsJournal({ uid: { value: "1" }, stamp: { date }, ...legacy } as IcsJournal),
			generateIcsFreeBusy({ uid: { value: "1" }, stamp: { date }, ...legacy } as IcsFreeBusy),
			generateIcsTimezone({
				id: { value: "Europe/Berlin" },
				props: [
					{
						type: "STANDARD",
						start: { value: new Date("1970-10-25T03:00:00Z") },
						offsetFrom: { value: "+0200" },
						offsetTo: { value: "+0100" },
						...legacy,
					},
				],
			} as IcsTimezone),
		]) {
			expect(lines(ics, "COMMENT")).toEqual(["COMMENT:Legacy"]);
		}
	});

	it("Writes a legacy `description` of a journal", () => {
		const journal = {
			uid: { value: "1" },
			stamp: { date },
			description: { value: "Legacy" },
		} as IcsJournal;

		expect(lines(generateIcsJournal(journal), "DESCRIPTION")).toEqual([
			"DESCRIPTION:Legacy",
		]);
	});

	it("Does not change the object passed in", () => {
		const journal = {
			uid: { value: "1" },
			stamp: { date },
			comment: { value: "Legacy" },
			comments: [{ value: "New" }],
		} as IcsJournal;

		generateIcsJournal(journal);

		expect(journal).toEqual({
			uid: { value: "1" },
			stamp: { date },
			comment: { value: "Legacy" },
			comments: [{ value: "New" }],
		});
	});
});
