import { generateIcsCalendar } from "@/lib/generate/components/calendar";
import { generateIcsEvent } from "@/lib/generate/components/event";
import { convertIcsCalendar } from "@/lib/parse/components/calendar";
import type { IcsCalendar, IcsEvent } from "@/types";

// #199: text parameters and other parameters of single values are generated again.

const date = new Date("2025-01-01T10:00:00Z");

const unfold = (ics: string) => ics.replace(/\r\n /g, "");

describe("Text properties", () => {
	it("Writes ALTREP, LANGUAGE and other parameters", () => {
		const event: IcsEvent = {
			uid: { value: "1" },
			stamp: { date },
			start: { date },
			duration: { hours: 1 },
			summary: {
				value: "Summary",
				language: "en",
				nonStandard: { "X-LABEL": "a" },
				iana: { FOO: "b" },
			},
			description: {
				value: "Plain, text",
				altRep: "data:text/html,%3Cb%3Erich%3C%2Fb%3E",
				language: "de",
			},
			location: { value: "Room", altRep: "http://example.com/room" },
			comments: [{ value: "Note" }],
		};

		const generated = unfold(generateIcsEvent(event));

		expect(generated).toContain("SUMMARY;LANGUAGE=en;FOO=b;X-LABEL=a:Summary\r\n");
		expect(generated).toContain(
			'DESCRIPTION;ALTREP="data:text/html,%3Cb%3Erich%3C%2Fb%3E";LANGUAGE=de:Plain\\, text\r\n',
		);
		expect(generated).toContain(
			'LOCATION;ALTREP="http://example.com/room":Room\r\n',
		);
		expect(generated).toContain("COMMENT:Note\r\n");
	});
});

describe("Other parameters on single values", () => {
	it("Writes them for the event values", () => {
		const event: IcsEvent = {
			uid: { value: "1", nonStandard: { "X-UID": "1" } },
			stamp: { date },
			start: { date },
			duration: { hours: 1, nonStandard: { "X-D": "1" } },
			summary: { value: "Summary" },
			url: { value: "https://example.com", iana: { VALUE: "URI" } },
			geo: { value: { lat: 37.386013, lon: -122.082932 } },
			priority: { value: 1, nonStandard: { "X-P": "high" } },
			class: { value: "PRIVATE", nonStandard: { "X-C": "1" } },
			status: { value: "CONFIRMED" },
			timeTransparent: { value: "OPAQUE", nonStandard: { "X-T": "1" } },
			sequence: { value: 2, nonStandard: { "X-SEQ": "1" } },
			recurrenceRule: { frequency: "DAILY", nonStandard: { "X-R": "1" } },
		};

		const generated = unfold(generateIcsEvent(event));

		expect(generated).toContain("UID;X-UID=1:1\r\n");
		expect(generated).toContain("DURATION;X-D=1:PT1H\r\n");
		expect(generated).toContain("URL;VALUE=URI:https://example.com\r\n");
		expect(generated).toContain("GEO:37.386013;-122.082932\r\n");
		expect(generated).toContain("PRIORITY;X-P=high:1\r\n");
		expect(generated).toContain("CLASS;X-C=1:PRIVATE\r\n");
		expect(generated).toContain("STATUS:CONFIRMED\r\n");
		expect(generated).toContain("TRANSP;X-T=1:OPAQUE\r\n");
		expect(generated).toContain("SEQUENCE;X-SEQ=1:2\r\n");
		expect(generated).toContain("RRULE;X-R=1:FREQ=DAILY\r\n");
	});

	it("Writes them for the calendar and timezone values", () => {
		const calendar: IcsCalendar = {
			version: { value: "2.0", nonStandard: { "X-V": "1" } },
			prodId: { value: "-//Test//EN" },
			method: { value: "PUBLISH", nonStandard: { "X-M": "1" } },
			names: [{ value: "Kalender", language: "de", nonStandard: { "X-N": "1" } }],
			timezones: [
				{
					id: { value: "Custom/Zone", nonStandard: { "X-T": "1" } },
					lastModified: {
						date: new Date("2024-01-01T12:00:00Z"),
						nonStandard: { "X-L": "1" },
					},
					props: [
						{
							type: "STANDARD",
							start: {
								value: new Date("1970-10-25T01:00:00Z"),
								nonStandard: { "X-D": "1" },
								iana: { FOO: "bar" },
							},
							offsetFrom: { value: "+0200", nonStandard: { "X-F": "1" } },
							offsetTo: { value: "+0100" },
							comments: [{ value: "Winterzeit", language: "de" }],
						},
					],
				},
			],
		};

		const generated = unfold(generateIcsCalendar(calendar));

		expect(generated).toContain("VERSION;X-V=1:2.0\r\n");
		expect(generated).toContain("PRODID:-//Test//EN\r\n");
		expect(generated).toContain("METHOD;X-M=1:PUBLISH\r\n");
		expect(generated).toContain("NAME;LANGUAGE=de;X-N=1:Kalender\r\n");
		expect(generated).toContain("X-WR-CALNAME:Kalender\r\n");
		expect(generated).toContain("TZID;X-T=1:Custom/Zone\r\n");
		expect(generated).toContain(
			"LAST-MODIFIED;X-L=1:20240101T120000Z\r\n",
		);
		expect(generated).toContain(
			"DTSTART;FOO=bar;X-D=1:19701025T030000\r\n",
		);
		expect(generated).toContain("TZOFFSETFROM;X-F=1:+0200\r\n");
		expect(generated).toContain("TZOFFSETTO:+0100\r\n");
		expect(generated).toContain("COMMENT;LANGUAGE=de:Winterzeit\r\n");
	});

	it("Round trips every parameter", () => {
		const ics = [
			"BEGIN:VCALENDAR",
			"VERSION;X-V=1:2.0",
			"PRODID:-//Test//EN",
			"X-WR-CALNAME;LANGUAGE=de:Kalender",
			"BEGIN:VTIMEZONE",
			"TZID:Custom/Zone",
			"LAST-MODIFIED;X-L=1:20240101T120000Z",
			"BEGIN:DAYLIGHT",
			"DTSTART;FOO=bar;X-D=1:19700329T020000",
			"TZOFFSETFROM:+0100",
			"TZOFFSETTO:+0200",
			"RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
			"END:DAYLIGHT",
			"END:VTIMEZONE",
			"BEGIN:VEVENT",
			"UID;X-UID=1:1",
			"DTSTAMP:20250101T090000Z",
			"DTSTART:20250101T100000Z",
			"DURATION;X-D=1:PT1H",
			'DESCRIPTION;ALTREP="cid:part1";LANGUAGE=de;X-A=b:Text',
			"SUMMARY;LANGUAGE=en:Summary",
			"SEQUENCE;X-S=1:0",
			"STATUS;X-S=1:TENTATIVE",
			"RRULE;X-R=1:FREQ=WEEKLY",
			"BEGIN:VALARM",
			"ACTION;X-A=1:DISPLAY",
			"TRIGGER:-PT15M",
			"REPEAT;X-R=1:2",
			"DURATION;X-D=1:PT5M",
			"DESCRIPTION;LANGUAGE=de:Erinnerung",
			"END:VALARM",
			"END:VEVENT",
			"END:VCALENDAR",
		].join("\r\n");

		const parsed = convertIcsCalendar(undefined, ics);
		const generated = generateIcsCalendar(parsed);

		expect(convertIcsCalendar(undefined, generated)).toEqual(parsed);
		expect(generateIcsCalendar(convertIcsCalendar(undefined, generated))).toBe(
			generated,
		);
	});
});
