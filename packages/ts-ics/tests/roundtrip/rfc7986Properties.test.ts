import {
	generateIcsCalendar,
	generateIcsEvent,
	generateIcsJournal,
	generateIcsTodo,
} from "@/lib";
import { convertIcsCalendar } from "@/lib/parse/components/calendar";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsJournal } from "@/lib/parse/components/journal";
import { convertIcsTodo } from "@/lib/parse/components/todo";
import type {
	IcsCalendar,
	IcsConference,
	IcsEvent,
	IcsImage,
	IcsJournal,
	IcsTodo,
} from "@/types";
import { icsTestData } from "../utils";

// #288: NAME, DESCRIPTION, UID, LAST-MODIFIED, URL, CATEGORIES, REFRESH-INTERVAL, SOURCE, COLOR,
// IMAGE and CONFERENCE of RFC 7986.

const date = new Date("2025-01-01T10:00:00Z");

const lines = (ics: string, name: string) =>
	ics
		.replace(/\r\n[ \t]/g, "")
		.split("\r\n")
		.filter((line) => line.startsWith(`${name}:`) || line.startsWith(`${name};`));

const calendarLines = (properties: string[]) =>
	icsTestData([
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:test",
		...properties,
		"END:VCALENDAR",
	]);

const componentLines = (name: string, properties: string[]) =>
	icsTestData([
		`BEGIN:${name}`,
		"UID:1",
		"DTSTAMP:20250101T090000Z",
		"DTSTART:20250101T090000Z",
		...properties,
		`END:${name}`,
	]);

const imageLines = [
	"IMAGE;VALUE=URI;DISPLAY=BADGE;FMTTYPE=image/png:https://example.com/images/party.png",
	'IMAGE;VALUE=URI;DISPLAY=fullsize,X-CUSTOM;ALTREP="https://example.com/":https://example.com/full.png',
	"IMAGE;VALUE=BINARY;ENCODING=BASE64;FMTTYPE=image/gif;X-A=1:R0lGODlhAQABAAAAACw=",
];

const images: IcsImage[] = [
	{
		type: "uri",
		url: "https://example.com/images/party.png",
		display: ["BADGE"],
		formatType: "image/png",
	},
	{
		type: "uri",
		url: "https://example.com/full.png",
		display: ["FULLSIZE", "X-CUSTOM"],
		altRep: "https://example.com/",
	},
	{
		type: "binary",
		binary: "R0lGODlhAQABAAAAACw=",
		formatType: "image/gif",
		nonStandard: { "X-A": "1" },
	},
];

const expectedImageLines = [
	"IMAGE;VALUE=URI;FMTTYPE=image/png;DISPLAY=BADGE:https://example.com/images/party.png",
	'IMAGE;VALUE=URI;ALTREP="https://example.com/";DISPLAY=FULLSIZE,X-CUSTOM:https://example.com/full.png',
	"IMAGE;VALUE=BINARY;ENCODING=BASE64;FMTTYPE=image/gif;X-A=1:R0lGODlhAQABAAAAACw=",
];

const conferenceLines = [
	"CONFERENCE;VALUE=URI;FEATURE=PHONE,MODERATOR;LABEL=Moderator dial-in:tel:+1-412-555-0123,,,654321",
	'CONFERENCE;VALUE=URI;FEATURE=AUDIO,video;LABEL="Join, now";LANGUAGE=en:https://chat.example.com/audio?id=123456',
	"CONFERENCE;VALUE=URI:xmpp:chat-123@conference.example.com",
];

const conferences: IcsConference[] = [
	{
		value: "tel:+1-412-555-0123,,,654321",
		features: ["PHONE", "MODERATOR"],
		label: "Moderator dial-in",
	},
	{
		value: "https://chat.example.com/audio?id=123456",
		features: ["AUDIO", "VIDEO"],
		label: "Join, now",
		language: "en",
	},
	{ value: "xmpp:chat-123@conference.example.com" },
];

const expectedConferenceLines = [
	"CONFERENCE;VALUE=URI;FEATURE=PHONE,MODERATOR;LABEL=Moderator dial-in:tel:+1-412-555-0123,,,654321",
	'CONFERENCE;VALUE=URI;FEATURE=AUDIO,VIDEO;LABEL="Join, now";LANGUAGE=en:https://chat.example.com/audio?id=123456',
	"CONFERENCE;VALUE=URI:xmpp:chat-123@conference.example.com",
];

describe("Parse", () => {
	it("Reads every RFC 7986 property of a calendar", () => {
		const calendar = convertIcsCalendar(
			undefined,
			calendarLines([
				"NAME;LANGUAGE=en:Company Vacation Days",
				"NAME;LANGUAGE=de:Betriebsurlaub",
				'DESCRIPTION;ALTREP="https://example.com/about":The company\\, its holidays',
				"DESCRIPTION;LANGUAGE=de:Die Feiertage",
				"UID:5FC53010-1267-4F8E-BC28-1D7AE55A7C99",
				"LAST-MODIFIED:20220101T120000Z",
				"URL:https://example.com/calendar",
				"CATEGORIES:HOLIDAY,WORK",
				"REFRESH-INTERVAL;VALUE=DURATION:P1W",
				"SOURCE;X-S=1:https://example.com/holidays.ics",
				"COLOR:turquoise",
				...imageLines,
			]),
		);

		expect(calendar.names).toEqual([
			{ value: "Company Vacation Days", language: "en" },
			{ value: "Betriebsurlaub", language: "de" },
		]);
		expect(calendar.descriptions).toEqual([
			{ value: "The company, its holidays", altRep: "https://example.com/about" },
			{ value: "Die Feiertage", language: "de" },
		]);
		expect(calendar.uid).toEqual({
			value: "5FC53010-1267-4F8E-BC28-1D7AE55A7C99",
		});
		expect(calendar.lastModified?.date).toEqual(
			new Date("2022-01-01T12:00:00Z"),
		);
		expect(calendar.url).toEqual({ value: "https://example.com/calendar" });
		expect(calendar.categories).toEqual([{ value: ["HOLIDAY", "WORK"] }]);
		expect(calendar.refreshInterval).toEqual({ weeks: 1 });
		expect(calendar.source).toEqual({
			value: "https://example.com/holidays.ics",
			nonStandard: { "X-S": "1" },
		});
		expect(calendar.color).toEqual({ value: "turquoise" });
		expect(calendar.images).toEqual(images);
		expect(calendar.iana).toBeUndefined();
		expect(calendar.nonStandard).toBeUndefined();
	});

	it("Reads X-WR-CALNAME as the name when there is no NAME", () => {
		const calendar = convertIcsCalendar(
			undefined,
			calendarLines(["X-WR-CALNAME;LANGUAGE=de:Kalender\\, privat"]),
		);

		expect(calendar.names).toEqual([
			{ value: "Kalender, privat", language: "de" },
		]);
		expect(calendar.nonStandard).toBeUndefined();
	});

	it("Prefers NAME over X-WR-CALNAME", () => {
		for (const properties of [
			["X-WR-CALNAME:Old", "NAME:New"],
			["NAME:New", "X-WR-CALNAME:Old"],
		]) {
			const calendar = convertIcsCalendar(undefined, calendarLines(properties));

			expect(calendar.names).toEqual([{ value: "New" }]);
			expect(calendar.nonStandard).toBeUndefined();
		}
	});

	it("Reads COLOR, IMAGE and CONFERENCE of VEVENT, VTODO and VJOURNAL", () => {
		for (const [name, convert] of [
			["VEVENT", convertIcsEvent],
			["VTODO", convertIcsTodo],
			["VJOURNAL", convertIcsJournal],
		] as const) {
			const component = convert(
				undefined,
				componentLines(name, [
					"COLOR:dodgerblue",
					...imageLines,
					...conferenceLines,
				]),
			);

			expect(component.color).toEqual({ value: "dodgerblue" });
			expect(component.images).toEqual(images);
			expect(component.conferences).toEqual(conferences);
			expect(component.iana).toBeUndefined();
		}
	});

	it("Keeps other parameters of IMAGE and CONFERENCE", () => {
		const event = convertIcsEvent(
			undefined,
			componentLines("VEVENT", [
				"IMAGE;VALUE=URI;FOO=bar:https://example.com/a.png",
				"CONFERENCE;VALUE=URI;X-ROOM=1;FOO=bar:https://example.com/join",
			]),
		);

		expect(event.images).toEqual([
			{ type: "uri", url: "https://example.com/a.png", iana: { FOO: "bar" } },
		]);
		expect(event.conferences).toEqual([
			{
				value: "https://example.com/join",
				nonStandard: { "X-ROOM": "1" },
				iana: { FOO: "bar" },
			},
		]);
	});
});

describe("Generate", () => {
	it("Writes every RFC 7986 property of a calendar", () => {
		const calendar: IcsCalendar = {
			version: { value: "2.0" },
			prodId: { value: "test" },
			names: [
				{ value: "Company, Vacation Days", language: "en" },
				{ value: "Betriebsurlaub", language: "de" },
			],
			descriptions: [{ value: "Holidays", altRep: "https://example.com/about" }],
			uid: { value: "5FC53010-1267-4F8E-BC28-1D7AE55A7C99" },
			lastModified: {
				date: new Date("2022-01-01T12:00:00Z"),
				local: {
					date: new Date("2022-01-01T13:00:00Z"),
					timezone: "Europe/Berlin",
					tzoffset: "+0100",
				},
			},
			url: { value: "https://example.com/calendar" },
			categories: [{ value: ["HOLIDAY", "WORK"] }],
			refreshInterval: { weeks: 1 },
			source: { value: "https://example.com/holidays.ics" },
			color: { value: "turquoise" },
			images,
		};

		const ics = generateIcsCalendar(calendar);

		expect(lines(ics, "NAME")).toEqual([
			"NAME;LANGUAGE=en:Company\\, Vacation Days",
			"NAME;LANGUAGE=de:Betriebsurlaub",
		]);
		expect(lines(ics, "X-WR-CALNAME")).toEqual([
			"X-WR-CALNAME:Company\\, Vacation Days",
		]);
		expect(lines(ics, "DESCRIPTION")).toEqual([
			'DESCRIPTION;ALTREP="https://example.com/about":Holidays',
		]);
		expect(lines(ics, "UID")).toEqual([
			"UID:5FC53010-1267-4F8E-BC28-1D7AE55A7C99",
		]);
		expect(lines(ics, "LAST-MODIFIED")).toEqual([
			"LAST-MODIFIED:20220101T120000Z",
		]);
		expect(lines(ics, "URL")).toEqual(["URL:https://example.com/calendar"]);
		expect(lines(ics, "CATEGORIES")).toEqual(["CATEGORIES:HOLIDAY,WORK"]);
		expect(lines(ics, "REFRESH-INTERVAL")).toEqual([
			"REFRESH-INTERVAL;VALUE=DURATION:P1W",
		]);
		expect(lines(ics, "SOURCE")).toEqual([
			"SOURCE:https://example.com/holidays.ics",
		]);
		expect(lines(ics, "COLOR")).toEqual(["COLOR:turquoise"]);
		expect(lines(ics, "IMAGE")).toEqual(expectedImageLines);
	});

	it("Writes no X-WR-CALNAME without a name", () => {
		const ics = generateIcsCalendar({
			version: { value: "2.0" },
			prodId: { value: "test" },
		});

		expect(lines(ics, "X-WR-CALNAME")).toEqual([]);
	});

	it("Writes the calendar properties before its components", () => {
		const ics = generateIcsCalendar({
			version: { value: "2.0" },
			prodId: { value: "test" },
			names: [{ value: "Name" }],
			events: [
				{
					uid: { value: "1" },
					stamp: { date },
					start: { date },
					duration: { hours: 1 },
					summary: { value: "Event" },
				},
			],
			iana: { BUSYTYPE: [{ value: "BUSY" }] },
		});

		const unfolded = ics.split("\r\n");
		const beginEvent = unfolded.indexOf("BEGIN:VEVENT");

		expect(unfolded.indexOf("NAME:Name")).toBeLessThan(beginEvent);
		expect(unfolded.indexOf("BUSYTYPE:BUSY")).toBeLessThan(beginEvent);
	});

	it("Writes COLOR, IMAGE and CONFERENCE of VEVENT, VTODO and VJOURNAL", () => {
		const values = {
			color: { value: "dodgerblue" },
			images,
			conferences,
		};

		const event: IcsEvent = {
			uid: { value: "1" },
			stamp: { date },
			start: { date },
			duration: { hours: 1 },
			summary: { value: "Event" },
			...values,
		};
		const todo: IcsTodo = { uid: { value: "1" }, stamp: { date }, ...values };
		const journal: IcsJournal = {
			uid: { value: "1" },
			stamp: { date },
			...values,
		};

		for (const ics of [
			generateIcsEvent(event),
			generateIcsTodo(todo),
			generateIcsJournal(journal),
		]) {
			expect(lines(ics, "COLOR")).toEqual(["COLOR:dodgerblue"]);
			expect(lines(ics, "IMAGE")).toEqual(expectedImageLines);
			expect(lines(ics, "CONFERENCE")).toEqual(expectedConferenceLines);
		}
	});
});

describe("Round trip", () => {
	it("Keeps the RFC 7986 properties through generate and parse", () => {
		const ics = calendarLines([
			"NAME;LANGUAGE=en:Holidays",
			"NAME;LANGUAGE=de:Feiertage",
			"DESCRIPTION:All holidays",
			"UID:1",
			"LAST-MODIFIED:20220101T120000Z",
			"URL:https://example.com/calendar",
			"CATEGORIES;LANGUAGE=en:HOLIDAY",
			"REFRESH-INTERVAL;VALUE=DURATION:PT12H",
			"SOURCE:https://example.com/holidays.ics",
			"COLOR:turquoise",
			...imageLines,
			"BEGIN:VEVENT",
			"UID:1",
			"DTSTAMP:20250101T090000Z",
			"DTSTART:20250101T090000Z",
			"DURATION:PT1H",
			"SUMMARY:Event",
			"COLOR:dodgerblue",
			...imageLines,
			...conferenceLines,
			"END:VEVENT",
		]);

		const parsed = convertIcsCalendar(undefined, ics);
		const generated = generateIcsCalendar(parsed);

		expect(convertIcsCalendar(undefined, generated)).toEqual(parsed);
		expect(generateIcsCalendar(convertIcsCalendar(undefined, generated))).toBe(
			generated,
		);
	});
});
