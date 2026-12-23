import { generateIcsEvent } from "@/lib/generate/components/event";
import { generateIcsJournal } from "@/lib/generate/components/journal";
import { generateIcsTodo } from "@/lib/generate/components/todo";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsJournal } from "@/lib/parse/components/journal";
import { convertIcsTodo } from "@/lib/parse/components/todo";
import type { IcsAttachment } from "@/types";
import { icsTestData } from "../utils";

// #205: ATTACH may appear more than once in VEVENT, VTODO and VJOURNAL, with parameters.

const unfold = (ics: string) => ics.replace(/\r\n /g, "");

const attachLines = [
	"ATTACH;FMTTYPE=application/postscript:ftp://example.com/pub/reports/r-960812.ps",
	"ATTACH;X-APPLE-FILENAME=a.wav:https://example.com/a",
	"ATTACH;FMTTYPE=text/plain;ENCODING=BASE64;VALUE=BINARY:VGhlIHF1aWNrIGJyb3duIGZveA==",
];

const attachments: IcsAttachment[] = [
	{
		type: "uri",
		url: "ftp://example.com/pub/reports/r-960812.ps",
		formatType: "application/postscript",
	},
	{
		type: "uri",
		url: "https://example.com/a",
		formatType: undefined,
		nonStandard: { "X-APPLE-FILENAME": "a.wav" },
	},
	{
		type: "binary",
		binary: "VGhlIHF1aWNrIGJyb3duIGZveA==",
		encoding: "BASE64",
		value: "BINARY",
		formatType: "text/plain",
	},
];

const component = (name: string, lines: string[]) =>
	icsTestData([
		`BEGIN:${name}`,
		"UID:1",
		"DTSTAMP:20250101T100000Z",
		...(name === "VEVENT" ? ["DTSTART:20250101T100000Z", "DURATION:PT1H"] : []),
		...lines,
		`END:${name}`,
	]);

describe("Parse", () => {
	it.each([
		["VEVENT", convertIcsEvent],
		["VTODO", convertIcsTodo],
		["VJOURNAL", convertIcsJournal],
	] as const)("Keeps every ATTACH of a %s with its parameters", (name, convert) => {
		const parsed = convert(undefined, component(name, attachLines));

		expect(parsed.attachments).toEqual(attachments);
		expect(parsed).not.toHaveProperty("attach");
	});
});

describe("Generate", () => {
	it.each([
		["VEVENT", convertIcsEvent, generateIcsEvent],
		["VTODO", convertIcsTodo, generateIcsTodo],
		["VJOURNAL", convertIcsJournal, generateIcsJournal],
	] as const)("Round trips every ATTACH of a %s", (name, convert, generate) => {
		const parsed = convert(undefined, component(name, attachLines));
		// biome-ignore lint/suspicious/noExplicitAny: one generator per component type
		const generated = unfold((generate as (data: any) => string)(parsed));

		expect(generated).toContain(
			"ATTACH;FMTTYPE=application/postscript:ftp://example.com/pub/reports/r-960812.ps\r\n",
		);
		expect(generated).toContain("ATTACH;X-APPLE-FILENAME=a.wav:https://example.com/a\r\n");
		expect(generated).toContain(
			"ATTACH;VALUE=BINARY;ENCODING=BASE64;FMTTYPE=text/plain:VGhlIHF1aWNrIGJyb3duIGZveA==\r\n",
		);
		expect(convert(undefined, generated).attachments).toEqual(attachments);
	});
});
