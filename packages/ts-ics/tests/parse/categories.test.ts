import { generateIcsEvent, generateIcsJournal, generateIcsTodo } from "@/lib";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsJournal } from "@/lib/parse/components/journal";
import { convertIcsTodo } from "@/lib/parse/components/todo";
import { splitIcsTextList } from "@/lib/parse/values/categories";
import type { IcsEvent, IcsJournal, IcsTodo } from "@/types";
import { icsTestData } from "../utils";

describe("CATEGORIES (#271)", () => {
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

	it.each(components)("$name merges multiple CATEGORIES lines", ({ name, convert, extra }) => {
		const parsed = convert(
			icsTestData([
				`BEGIN:${name}`,
				"UID:1@example.com",
				...extra,
				"CATEGORIES:APPOINTMENT,EDUCATION",
				"CATEGORIES:A\\,B,C",
				"CATEGORIES:MEETING",
				`END:${name}`,
			]),
		);

		expect(parsed.categories).toEqual([
			"APPOINTMENT",
			"EDUCATION",
			"A,B",
			"C",
			"MEETING",
		]);
	});

	const categories = ["A,B", "C;D", "E\\F", "PLAIN"];
	const escaped = "CATEGORIES:A\\,B,C\\;D,E\\\\F,PLAIN";
	const date = new Date("2025-01-01T00:00:00Z");

	it("escapes categories when generating VEVENT and round-trips", () => {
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
		expect(convertIcsEvent(undefined, ics).categories).toEqual(categories);
	});

	it("escapes categories when generating VTODO and round-trips", () => {
		const todo: IcsTodo = { uid: { value: "1" }, stamp: { date }, categories };
		const ics = generateIcsTodo(todo);
		expect(ics).toContain(escaped);
		expect(convertIcsTodo(undefined, ics).categories).toEqual(categories);
	});

	it("escapes categories when generating VJOURNAL and round-trips", () => {
		const journal: IcsJournal = { uid: { value: "1" }, stamp: { date }, categories };
		const ics = generateIcsJournal(journal);
		expect(ics).toContain(escaped);
		expect(convertIcsJournal(undefined, ics).categories).toEqual(categories);
	});
});
