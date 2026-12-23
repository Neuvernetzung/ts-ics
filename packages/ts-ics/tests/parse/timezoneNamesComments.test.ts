import { convertIcsTimezoneProp, generateIcsTimezoneProp } from "@/lib";
import type { IcsTimezoneProp } from "@/types";
import { icsTestData } from "../utils";

describe("TZNAME and COMMENT in STANDARD/DAYLIGHT (#286)", () => {
	it("keeps every TZNAME and COMMENT line with its LANGUAGE", () => {
		const prop = convertIcsTimezoneProp(
			undefined,
			icsTestData([
				"BEGIN:STANDARD",
				"DTSTART:19701025T030000",
				"TZOFFSETFROM:+0200",
				"TZOFFSETTO:+0100",
				"TZNAME;LANGUAGE=en:CET",
				"TZNAME;LANGUAGE=de;X-FOO=bar:MEZ",
				"TZNAME:Central\\, European",
				"COMMENT;LANGUAGE=en:Winter time",
				"COMMENT;LANGUAGE=de:Winterzeit",
				"END:STANDARD",
			]),
		);

		expect(prop.names).toEqual([
			{ value: "CET", language: "en" },
			{ value: "MEZ", language: "de", nonStandard: { "X-FOO": "bar" } },
			{ value: "Central, European" },
		]);
		expect(prop.comments).toEqual([
			{ value: "Winter time", language: "en" },
			{ value: "Winterzeit", language: "de" },
		]);
	});

	it("writes one line per entry and round-trips", () => {
		const prop: IcsTimezoneProp = {
			type: "DAYLIGHT",
			start: { value: new Date(1970, 2, 29, 2) },
			offsetFrom: { value: "+0100" },
			offsetTo: { value: "+0200" },
			names: [
				{ value: "CEST", language: "en" },
				{ value: "MESZ", language: "de" },
				{ value: "A,B" },
			],
			comments: [
				{ value: "Summer time", language: "en" },
				{ value: "Sommerzeit", language: "de" },
			],
		};

		const ics = generateIcsTimezoneProp(prop);

		expect(ics).toContain("TZNAME;LANGUAGE=en:CEST\r\n");
		expect(ics).toContain("TZNAME;LANGUAGE=de:MESZ\r\n");
		expect(ics).toContain("TZNAME:A\\,B\r\n");
		expect(ics).toContain("COMMENT;LANGUAGE=en:Summer time\r\n");
		expect(ics).toContain("COMMENT;LANGUAGE=de:Sommerzeit\r\n");

		const parsed = convertIcsTimezoneProp(undefined, ics);
		expect(parsed.names).toEqual(prop.names);
		expect(parsed.comments).toEqual(prop.comments);
	});
});
