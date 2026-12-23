import { generateIcsAttendee } from "@/lib/generate/values/attendee";
import { generateIcsOptions } from "@/lib/generate/utils/generateOptions";
import { getLine } from "@/lib/parse/utils/line";
import {
	getLineOptionValue,
	getLineOptionValues,
	splitOptions,
} from "@/lib/parse/utils/options";
import { convertIcsAttendee } from "@/lib/parse/values/attendee";

// Parameter model (#284): RFC 5545 3.2, 3.2.4, 3.2.5, 3.2.11 and RFC 6868.

describe("Parameter parsing", () => {
	it("keeps every value of a multi-valued parameter, each unquoted on its own", () => {
		const { line } = getLine(
			'ATTENDEE;MEMBER="mailto:a@x.de","mailto:b@x.de":mailto:c@x.de',
		);

		expect(line.options?.MEMBER).toEqual(["mailto:a@x.de", "mailto:b@x.de"]);
	});

	it("keeps a single value as a string", () => {
		const { line } = getLine('ATTENDEE;MEMBER="mailto:a@x.de":mailto:c@x.de');

		expect(line.options?.MEMBER).toBe("mailto:a@x.de");
	});

	it("does not split at commas, semicolons or colons inside quotes", () => {
		const { line } = getLine(
			'ATTENDEE;CN="Doe, John; Jr.";DIR="ldap://x.de:389/a,b":mailto:c@x.de',
		);

		expect(line.options?.CN).toBe("Doe, John; Jr.");
		expect(line.options?.DIR).toBe("ldap://x.de:389/a,b");
		expect(line.value).toBe("mailto:c@x.de");
	});

	it("splits unquoted values at commas", () => {
		const options = splitOptions(["X-LIST=a,b,c"]);

		expect(options["X-LIST"]).toEqual(["a", "b", "c"]);
	});

	it("keeps all values of a parameter that occurs more than once", () => {
		const options = splitOptions([
			'MEMBER="mailto:a@x.de"',
			'member="mailto:b@x.de","mailto:c@x.de"',
		]);

		expect(options.MEMBER).toEqual([
			"mailto:a@x.de",
			"mailto:b@x.de",
			"mailto:c@x.de",
		]);
	});

	it("upper-cases parameter names", () => {
		const options = splitOptions(["cn=Jane", "x-Foo=bar"]);

		expect({ ...options }).toEqual({ CN: "Jane", "X-FOO": "bar" });
	});

	it("keeps unknown IANA and X- parameters", () => {
		const { line } = getLine(
			'ATTENDEE;X-NUM-GUESTS=0;SCHEDULE-STATUS="2.0","3.7";EMAIL=a@x.de:mailto:a@x.de',
		);

		expect({ ...line.options }).toEqual({
			"X-NUM-GUESTS": "0",
			"SCHEDULE-STATUS": ["2.0", "3.7"],
			EMAIL: "a@x.de",
		});
	});

	it("decodes RFC 6868 escapes in each value", () => {
		const options = splitOptions(["X-A=\"a^'b^nc\",\"d^^e\""]);

		expect(options["X-A"]).toEqual(['a"b\nc', "d^e"]);
	});

	it("keeps empty values", () => {
		expect(splitOptions(["X-A="])["X-A"]).toBe("");
		expect(splitOptions(['X-A="",b'])["X-A"]).toEqual(["", "b"]);
	});
});

describe("Parameter accessors", () => {
	const options = splitOptions([
		'MEMBER="mailto:a@x.de","mailto:b@x.de"',
		"CN=Doe, John",
		"ROLE=CHAIR",
	]);

	it("returns all values as an array", () => {
		expect(getLineOptionValues(options, "member")).toEqual([
			"mailto:a@x.de",
			"mailto:b@x.de",
		]);
		expect(getLineOptionValues(options, "ROLE")).toEqual(["CHAIR"]);
		expect(getLineOptionValues(options, "DIR")).toBeUndefined();
		expect(getLineOptionValues(undefined, "DIR")).toBeUndefined();
	});

	it("joins a single-valued parameter that was split at an unquoted comma", () => {
		expect(getLineOptionValue(options, "CN")).toBe("Doe, John");
		expect(getLineOptionValue(options, "role")).toBe("CHAIR");
		expect(getLineOptionValue(options, "DIR")).toBeUndefined();
	});
});

describe("Attendee with multi-valued parameters", () => {
	const input =
		'ATTENDEE;MEMBER="mailto:a@x.de","mailto:b@x.de";DELEGATED-FROM="mailto:c@x.de";DELEGATED-TO="mailto:d@x.de","mailto:e@x.de":mailto:f@x.de';

	it("parses MEMBER, DELEGATED-FROM and DELEGATED-TO as arrays", () => {
		const attendee = convertIcsAttendee(undefined, getLine(input).line);

		expect(attendee.member).toEqual(["mailto:a@x.de", "mailto:b@x.de"]);
		expect(attendee.delegatedFrom).toEqual(["mailto:c@x.de"]);
		expect(attendee.delegatedTo).toEqual(["mailto:d@x.de", "mailto:e@x.de"]);
		expect(attendee.uri).toBe("mailto:f@x.de");
	});

	it("generates every value quoted on its own and round-trips", () => {
		const attendee = convertIcsAttendee(undefined, getLine(input).line);

		const generated = generateIcsAttendee(attendee, "ATTENDEE").replace(
			/\r\n /g,
			"",
		);

		expect(generated).toContain(
			'MEMBER="mailto:a@x.de","mailto:b@x.de"',
		);
		expect(generated).toContain('DELEGATED-TO="mailto:d@x.de","mailto:e@x.de"');

		const reparsed = convertIcsAttendee(
			undefined,
			getLine(generated.trimEnd()).line,
		);

		expect(reparsed).toEqual(attendee);
	});
});

describe("Generating parameters", () => {
	it("writes an array as a comma-separated list and quotes values that need it", () => {
		expect(
			generateIcsOptions([{ key: "X-LIST", value: ["a", "b,c", 'd"e'] }]),
		).toBe('X-LIST=a,"b,c",d^\'e');
	});

	it("round-trips multi-valued parameters", () => {
		const options = generateIcsOptions([
			{ key: "X-LIST", value: ["a", "b,c", "d;e:f"] },
		]);

		expect(splitOptions([options as string])["X-LIST"]).toEqual([
			"a",
			"b,c",
			"d;e:f",
		]);
	});
});
