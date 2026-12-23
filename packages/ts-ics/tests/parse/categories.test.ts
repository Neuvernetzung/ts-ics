import { generateIcsEvent, generateIcsJournal, generateIcsTodo } from "@/lib";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsJournal } from "@/lib/parse/components/journal";
import { convertIcsTodo } from "@/lib/parse/components/todo";
import { splitIcsTextList } from "@/lib/parse/values/categories";
import type { IcsCategories, IcsEvent, IcsJournal, IcsTodo } from "@/types";
import { icsTestData } from "../utils";

describe("CATEGORIES (#271, #286)", () => {
	it("splits only at unescaped commas and unescapes values", () => {
		expect(splitIcsTextList("A\\,B,C")).toEqual(["A,B", "C"]);
		expect(splitIcsTextList("A\\\\,B")).toEqual(["A\\", "B"]);
		expect(splitIcsTextList("A\\;B,C\\nD")).toEqual(["A;B", "C\nD"]);
	});

	const components = [
		{
			name: "VEVENT",
			convert: (s: string) => convertIcsEvent(undefined, s),
			extra: ["DTSTAMP:19970901T130000Z", "DTSTART:19970903T163000Z"],
		},
		{
			name: "VTODO",
			convert: (s: string) => convertIcsTodo(undefined, s),
			extra: ["DTSTAMP:19970901T130000Z"],
		},
		{
			name: "VJOURNAL",
			convert: (s: string) => convertIcsJournal(undefined, s),
			extra: ["DTSTAMP:19970901T130000Z"],
		},
	];

	it.each(components)(
		"$name keeps every CATEGORIES line with its LANGUAGE",
		({ name, convert, extra }) => {
			const parsed = convert(
				icsTestData([
					`BEGIN:${name}`,
					"UID:1@example.com",
					...extra,
					"CATEGORIES;LANGUAGE=en:APPOINTMENT,EDUCATION",
					"CATEGORIES:A\\,B,C",
					"CATEGORIES;LANGUAGE=de;X-FOO=bar:BESPRECHUNG",
					"CATEGORIES:",
					`END:${name}`,
				]),
			);

			expect(parsed.categories).toEqual([
				{ value: ["APPOINTMENT", "EDUCATION"], language: "en" },
				{ value: ["A,B", "C"] },
				{
					value: ["BESPRECHUNG"],
					language: "de",
					nonStandard: { "X-FOO": "bar" },
				},
			]);
		},
	);

	const categories: IcsCategories[] = [
		{ value: ["A,B", "C;D", "E\\F", "PLAIN"] },
		{ value: ["Besprechung"], language: "de" },
	];
	const escaped = "CATEGORIES:A\\,B,C\\;D,E\\\\F,PLAIN\r\n";
	const german = "CATEGORIES;LANGUAGE=de:Besprechung\r\n";
	const date = new Date("2025-01-01T00:00:00Z");

	it("writes one line per entry in VEVENT and round-trips", () => {
		const event: IcsEvent = {
			uid: { value: "1" },
			summary: { value: "Event" },
			stamp: { date },
			start: { date },
			duration: { hours: 1 },
			categories,
		};
		const ics = generateIcsEvent(event);
		expect(ics).toContain(escaped);
		expect(ics).toContain(german);
		expect(convertIcsEvent(undefined, ics).categories).toEqual(categories);
	});

	it("writes one line per entry in VTODO and round-trips", () => {
		const todo: IcsTodo = { uid: { value: "1" }, stamp: { date }, categories };
		const ics = generateIcsTodo(todo);
		expect(ics).toContain(escaped);
		expect(ics).toContain(german);
		expect(convertIcsTodo(undefined, ics).categories).toEqual(categories);
	});

	it("writes one line per entry in VJOURNAL and round-trips", () => {
		const journal: IcsJournal = {
			uid: { value: "1" },
			stamp: { date },
			categories,
		};
		const ics = generateIcsJournal(journal);
		expect(ics).toContain(escaped);
		expect(ics).toContain(german);
		expect(convertIcsJournal(undefined, ics).categories).toEqual(categories);
	});
});
