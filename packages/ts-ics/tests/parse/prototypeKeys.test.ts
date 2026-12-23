import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertNonStandardValues } from "@/lib/parse/nonStandard/nonStandardValues";
import type { NonStandardValuesGeneric } from "@/types";
import { getLine } from "@/lib/parse/utils/line";
import { splitOptions } from "@/lib/parse/utils/options";
import { generateNonStandardValues } from "@/lib/generate/nonStandard/nonStandardValues";
import { icsTestData } from "../utils";

// Keys derived from input must neither change a prototype nor shadow
// Object.prototype methods (#306).

const parseEvent = (lines: string[]) =>
	convertIcsEvent(
		undefined,
		icsTestData([
			"BEGIN:VEVENT",
			"UID:abc@example.com",
			"DTSTAMP:20250101T090000Z",
			"DTSTART:20250101T100000Z",
			...lines,
			"END:VEVENT",
		]),
		{ nonStandard: {} },
	);

it("Keeps X-__PROTO__ as an own key without changing the prototype", () => {
	// "_" is not allowed in content-line names (RFC 5545 3.1), so the line
	// splitter never emits this name; the converter must still handle it.
	const result = convertNonStandardValues(
		{} as { nonStandard?: NonStandardValuesGeneric },
		[{ name: "X-__PROTO__", value: "pwn" }],
	);
	const nonStandard = result.nonStandard as Record<string, unknown>;

	expect(Object.getPrototypeOf(nonStandard)).toBeNull();
	expect(Object.keys(nonStandard)).toEqual(["__proto__"]);
	// biome-ignore lint/suspicious/noProto: reads the own "__proto__" key the parser must create
	expect(nonStandard.__proto__).toEqual([{ name: "X-__PROTO__", value: "pwn" }]);
	expect(({} as Record<string, unknown>).pwn).toBeUndefined();
});

it("Stores X- names of Object.prototype members as plain own values", () => {
	const event = parseEvent([
		"X-CONSTRUCTOR:c",
		"X-HAS-OWN-PROPERTY:h",
		"X-TO-STRING:t",
	]);
	const nonStandard = event.nonStandard as Record<string, unknown>;

	expect(Object.getPrototypeOf(nonStandard)).toBeNull();
	expect({ ...nonStandard }).toEqual({
		constructor: [{ name: "X-CONSTRUCTOR", value: "c" }],
		hasOwnProperty: [{ name: "X-HAS-OWN-PROPERTY", value: "h" }],
		toString: [{ name: "X-TO-STRING", value: "t" }],
	});
	expect(Object.hasOwn(nonStandard, "constructor")).toBe(true);
	expect(typeof Object.prototype.hasOwnProperty).toBe("function");
	expect(typeof Object.prototype.toString).toBe("function");
});

it("Does not touch the prototype for a parameter named __proto__", () => {
	const { line } = getLine("X-FOO;__proto__=bar;constructor=baz:value");

	expect(Object.getPrototypeOf(line.options)).toBeNull();
	expect({ ...line.options }).toEqual({ __PROTO__: "bar", CONSTRUCTOR: "baz" });
	expect(({} as Record<string, unknown>).bar).toBeUndefined();
});

it("Builds parameter records without a prototype, independent of casing", () => {
	const options = splitOptions(["__proto__=bar", "hasOwnProperty=baz"]);

	expect(Object.getPrototypeOf(options)).toBeNull();
	// Parameter names are upper-cased (RFC 5545 3.1).
	expect(Object.keys(options)).toEqual(["__PROTO__", "HASOWNPROPERTY"]);
	expect(options.__PROTO__).toBe("bar");
	expect(Object.getPrototypeOf({})).toBe(Object.prototype);
});

it("Generates X- names of Object.prototype members with an options object", () => {
	const event = parseEvent(["X-CONSTRUCTOR:c", "X-TO-STRING:t"]);

	const generated = generateNonStandardValues(event.nonStandard, {});

	expect(generated).toContain("X-CONSTRUCTOR:c");
	expect(generated).toContain("X-TO-STRING:t");
});
