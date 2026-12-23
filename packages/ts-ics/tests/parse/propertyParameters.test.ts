import { convertIcsAlarm } from "@/lib/parse/components/alarm";
import { convertIcsCalendar } from "@/lib/parse/components/calendar";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsFreeBusy } from "@/lib/parse/components/freebusy";
import { convertIcsJournal } from "@/lib/parse/components/journal";
import { convertIcsTimezone } from "@/lib/parse/components/timezone";
import { convertIcsTodo } from "@/lib/parse/components/todo";
import { icsTestData } from "../utils";

// #199: every property allows other-param (RFC 5545 §3.2), text properties also ALTREP and LANGUAGE.

const eventLines = (lines: string[]) =>
	icsTestData([
		"BEGIN:VEVENT",
		"DTSTAMP:20250101T090000Z",
		"DTSTART:20250101T100000Z",
		...lines,
		"END:VEVENT",
	]);

describe("Text properties", () => {
	it("Parses ALTREP and LANGUAGE", () => {
		const event = convertIcsEvent(
			undefined,
			eventLines([
				"UID:1",
				'DESCRIPTION;ALTREP="cid:part1.0001@example.org";LANGUAGE=de-DE:Beschreibung',
				"SUMMARY;LANGUAGE=en:Summary",
				'LOCATION;ALTREP="http://example.com/room":Room 1',
				"COMMENT;LANGUAGE=fr:Commentaire",
			]),
		);

		expect(event.description).toEqual({
			value: "Beschreibung",
			altRep: "cid:part1.0001@example.org",
			language: "de-DE",
		});
		expect(event.summary).toEqual({ value: "Summary", language: "en" });
		expect(event.location).toEqual({
			value: "Room 1",
			altRep: "http://example.com/room",
		});
		expect(event.comments).toEqual([{ value: "Commentaire", language: "fr" }]);
	});

	it("Keeps other IANA and X- parameters", () => {
		const event = convertIcsEvent(
			undefined,
			eventLines([
				"UID:1",
				"SUMMARY;X-LABEL=a;FOO=b;LANGUAGE=de:Text",
			]),
		);

		expect(event.summary).toEqual({
			value: "Text",
			language: "de",
			nonStandard: { "X-LABEL": "a" },
			iana: { FOO: "b" },
		});
	});

	it("Does not add parameter fields to plain text", () => {
		const event = convertIcsEvent(undefined, eventLines(["UID:1", "SUMMARY:x"]));

		expect(event.summary).toStrictEqual({ value: "x" });
	});

	it("Parses text properties of every component", () => {
		const todo = convertIcsTodo(
			undefined,
			icsTestData([
				"BEGIN:VTODO",
				"UID:1",
				"DTSTAMP:20250101T090000Z",
				"SUMMARY;LANGUAGE=de:Aufgabe",
				"BEGIN:VALARM",
				"ACTION;X-A=1:DISPLAY",
				"TRIGGER:-PT15M",
				"DESCRIPTION;LANGUAGE=de:Erinnerung",
				"END:VALARM",
				"END:VTODO",
			]),
		);

		expect(todo.summary).toEqual({ value: "Aufgabe", language: "de" });
		expect(todo.alarms?.[0].action).toEqual({
			value: "DISPLAY",
			nonStandard: { "X-A": "1" },
		});
		expect(todo.alarms?.[0].description).toEqual({
			value: "Erinnerung",
			language: "de",
		});

		const journal = convertIcsJournal(
			undefined,
			icsTestData([
				"BEGIN:VJOURNAL",
				"UID:1",
				"DTSTAMP:20250101T090000Z",
				'DESCRIPTION;ALTREP="http://example.com/j":Journal',
				"END:VJOURNAL",
			]),
		);

		expect(journal.descriptions?.[0]).toEqual({
			value: "Journal",
			altRep: "http://example.com/j",
		});

		const freeBusy = convertIcsFreeBusy(
			undefined,
			icsTestData([
				"BEGIN:VFREEBUSY",
				"UID;X-A=1:1",
				"DTSTAMP:20250101T090000Z",
				"COMMENT;LANGUAGE=en:Busy",
				"END:VFREEBUSY",
			]),
		);

		expect(freeBusy.uid).toEqual({ value: "1", nonStandard: { "X-A": "1" } });
		expect(freeBusy.comments).toEqual([{ value: "Busy", language: "en" }]);
	});
});

describe("Other parameters on single values", () => {
	it("Keeps them on the event values", () => {
		const event = convertIcsEvent(
			undefined,
			eventLines([
				"UID;X-UID=1:abc@example.com",
				"URL;VALUE=URI:https://example.com",
				"GEO;X-SOURCE=gps:37.386013;-122.082932",
				"PRIORITY;X-P=high:1",
				"CLASS;X-C=1:PRIVATE",
				"STATUS;X-S=1:CONFIRMED",
				"TRANSP;X-T=1:OPAQUE",
				"SEQUENCE;X-SEQ=1:2",
				"DURATION;X-D=1:PT1H",
				"RRULE;X-R=1:FREQ=DAILY;COUNT=2",
			]),
		);

		expect(event.uid).toEqual({
			value: "abc@example.com",
			nonStandard: { "X-UID": "1" },
		});
		expect(event.url).toEqual({
			value: "https://example.com",
			iana: { VALUE: "URI" },
		});
		expect(event.geo).toEqual({
			value: "37.386013;-122.082932",
			nonStandard: { "X-SOURCE": "gps" },
		});
		expect(event.priority).toEqual({
			value: "1",
			nonStandard: { "X-P": "high" },
		});
		expect(event.class).toEqual({
			value: "PRIVATE",
			nonStandard: { "X-C": "1" },
		});
		expect(event.status).toEqual({
			value: "CONFIRMED",
			nonStandard: { "X-S": "1" },
		});
		expect(event.timeTransparent).toEqual({
			value: "OPAQUE",
			nonStandard: { "X-T": "1" },
		});
		expect(event.sequence).toEqual({
			value: 2,
			nonStandard: { "X-SEQ": "1" },
		});
		expect(event.duration).toEqual({
			hours: 1,
			nonStandard: { "X-D": "1" },
		});
		expect(event.recurrenceRule).toEqual({
			frequency: "DAILY",
			count: 2,
			nonStandard: { "X-R": "1" },
		});
	});

	it("Keeps them on PERCENT-COMPLETE and REPEAT", () => {
		const todo = convertIcsTodo(
			undefined,
			icsTestData([
				"BEGIN:VTODO",
				"UID:1",
				"DTSTAMP:20250101T090000Z",
				"PERCENT-COMPLETE;X-P=1:50",
				"END:VTODO",
			]),
		);

		expect(todo.percentComplete).toEqual({
			value: 50,
			nonStandard: { "X-P": "1" },
		});

		const alarm = convertIcsAlarm(
			undefined,
			icsTestData([
				"BEGIN:VALARM",
				"ACTION:DISPLAY",
				"TRIGGER:-PT15M",
				"REPEAT;X-R=1:3",
				"DURATION:PT5M",
				"END:VALARM",
			]),
		);

		expect(alarm.repeat).toEqual({ value: 3, nonStandard: { "X-R": "1" } });
		expect(alarm.duration).toEqual({ minutes: 5 });
	});

	it("Keeps them on the calendar values", () => {
		const calendar = convertIcsCalendar(
			undefined,
			icsTestData([
				"BEGIN:VCALENDAR",
				"VERSION;X-V=1:2.0",
				"PRODID;X-P=1:-//Test//EN",
				"METHOD;X-M=1:PUBLISH",
				"X-WR-CALNAME;LANGUAGE=de:Kalender",
				"END:VCALENDAR",
			]),
		);

		expect(calendar.version).toEqual({
			value: "2.0",
			nonStandard: { "X-V": "1" },
		});
		expect(calendar.prodId).toEqual({
			value: "-//Test//EN",
			nonStandard: { "X-P": "1" },
		});
		expect(calendar.method).toEqual({
			value: "PUBLISH",
			nonStandard: { "X-M": "1" },
		});
		expect(calendar.name).toEqual({
			value: "Kalender",
			iana: { LANGUAGE: "de" },
		});
	});

	it("Keeps them on the timezone values", () => {
		const timezone = convertIcsTimezone(
			undefined,
			icsTestData([
				"BEGIN:VTIMEZONE",
				"TZID;X-T=1:Europe/Berlin",
				"TZURL;X-U=1:http://tzurl.org/zoneinfo/Europe/Berlin",
				"LAST-MODIFIED;X-L=1;FOO=bar:20240101T120000Z",
				"BEGIN:STANDARD",
				"DTSTART;VALUE=DATE-TIME;X-D=1;FOO=baz:19701025T030000",
				"TZOFFSETFROM;X-F=1:+0200",
				"TZOFFSETTO;X-T=1:+0100",
				"TZNAME:CET",
				"COMMENT;LANGUAGE=de:Winterzeit",
				"END:STANDARD",
				"END:VTIMEZONE",
			]),
		);

		expect(timezone.id).toEqual({
			value: "Europe/Berlin",
			nonStandard: { "X-T": "1" },
		});
		expect(timezone.url).toEqual({
			value: "http://tzurl.org/zoneinfo/Europe/Berlin",
			nonStandard: { "X-U": "1" },
		});
		expect(timezone.props[0].offsetFrom).toEqual({
			value: "+0200",
			nonStandard: { "X-F": "1" },
		});
		expect(timezone.props[0].offsetTo).toEqual({
			value: "+0100",
			nonStandard: { "X-T": "1" },
		});
		expect(timezone.props[0].names).toEqual([{ value: "CET" }]);
		expect(timezone.props[0].comments?.[0]).toEqual({
			value: "Winterzeit",
			language: "de",
		});
		expect(timezone.lastModified).toEqual({
			date: new Date("2024-01-01T12:00:00.000Z"),
			type: "DATE-TIME",
			nonStandard: { "X-L": "1" },
			iana: { FOO: "bar" },
		});
		// VALUE has its own meaning and is not kept (RFC 5545 §3.6.5, #327).
		expect(timezone.props[0].start).toEqual({
			value: new Date("1970-10-25T01:00:00.000Z"),
			nonStandard: { "X-D": "1" },
			iana: { FOO: "baz" },
		});
	});
});
