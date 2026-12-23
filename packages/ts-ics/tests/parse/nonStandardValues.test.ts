import * as z from "zod";
import { convertNonStandardValues } from "@/lib/parse/nonStandard/nonStandardValues";
import type { IcsUnknownProperty, NonStandardValuesGeneric } from "@/types";

const createBase = (): { nonStandard?: NonStandardValuesGeneric } => ({});

it("Parse non standard values", () => {
	const nonStandardValue = "Test";
	const keyName = "handledProp";
	const propertyName = "X-HANDLED-PROP-123";

	const properties: IcsUnknownProperty[] = [
		{ name: propertyName, value: nonStandardValue },
	];

	const result = convertNonStandardValues(createBase(), properties, {
		[keyName]: {
			name: propertyName,
			convert: ({ line }) => line.value,
			schema: z.string(),
		},
	});

	expect(result.nonStandard?.[keyName]).toBe(nonStandardValue);
});

it("Keeps unhandled non standard values with their name", () => {
	const properties: IcsUnknownProperty[] = [
		{ name: "X-UNHANDLED-PROP", value: "Test" },
	];

	const result = convertNonStandardValues(createBase(), properties);

	expect(result.nonStandard?.unhandledProp).toEqual([
		{ name: "X-UNHANDLED-PROP", value: "Test" },
	]);
});

it("Keeps every occurrence and the parameters of unhandled non standard values", () => {
	const properties: IcsUnknownProperty[] = [
		{ name: "X-FOO", value: "a" },
		{ name: "X-FOO", value: "b", options: { "X-BAR": "baz" } },
	];

	const result = convertNonStandardValues(createBase(), properties);

	expect(result.nonStandard?.foo).toEqual([
		{ name: "X-FOO", value: "a" },
		{ name: "X-FOO", value: "b", options: { "X-BAR": "baz" } },
	]);
});

it("Does not set nonStandard without X- properties", () => {
	const result = convertNonStandardValues(createBase(), []);

	expect(result).toEqual({});
});

it("Parse non standard values as number", () => {
	const nonStandardValue = "5";
	const nonStandardFinalValue = 5;
	const keyName = "handledProp";
	const propertyName = "X-HANDLED-PROP-123";

	const properties: IcsUnknownProperty[] = [
		{ name: propertyName, value: nonStandardValue },
	];

	const result = convertNonStandardValues(createBase(), properties, {
		[keyName]: {
			name: propertyName,
			convert: ({ line }) => parseInt(line.value, 10),
			schema: z.number(),
		},
	});

	expect(result.nonStandard?.[keyName]).toBe(nonStandardFinalValue);
});

it("Parse non standard values with options", () => {
	const nonStandardValue = "Test";
	const options = { age: "25" };
	const keyName = "handledProp";
	const propertyName = "X-HANDLED-PROP-123";

	const properties: IcsUnknownProperty[] = [
		{ name: propertyName, value: nonStandardValue, options },
	];

	const result = convertNonStandardValues(createBase(), properties, {
		[keyName]: {
			name: propertyName,
			convert: ({ line }) => ({
				name: line.value,
				age: line.options?.age ? parseInt(String(line.options.age), 10) : undefined,
			}),
			schema: z.object({ name: z.string(), age: z.number().optional() }),
		},
	});

	expect(result.nonStandard?.[keyName]).toStrictEqual({
		name: nonStandardValue,
		age: parseInt(options.age, 10),
	});
});

it("Keeps the last occurrence of a configured non standard value", () => {
	const properties: IcsUnknownProperty[] = [
		{ name: "X-FOO", value: "a" },
		{ name: "X-FOO", value: "b" },
	];

	const result = convertNonStandardValues(createBase(), properties, {
		foo: { name: "X-FOO", convert: ({ line }) => line.value },
	});

	expect(result.nonStandard?.foo).toBe("b");
});

it("Converts every occurrence of a configured non standard value", () => {
	const properties: IcsUnknownProperty[] = [
		{ name: "X-FOO", value: "1" },
		{ name: "X-BAR", value: "x" },
		{ name: "x-foo", value: "2", options: { "X-BAZ": "qux" } },
	];

	const result = convertNonStandardValues(createBase(), properties, {
		foo: {
			name: "X-FOO",
			convert: ({ lines }) => lines.map((line) => Number(line.value)),
			schema: z.array(z.number()),
		},
	});

	expect(result.nonStandard?.foo).toEqual([1, 2]);
	expect(result.nonStandard?.bar).toEqual([{ name: "X-BAR", value: "x" }]);
	// The key order follows the first occurrence in the input.
	expect(Object.keys(result.nonStandard ?? {})).toEqual(["foo", "bar"]);
});

it("Validates the value returned by convert", () => {
	const properties: IcsUnknownProperty[] = [
		{ name: "X-FOO", value: "1" },
		{ name: "X-FOO", value: "2" },
	];

	expect(() =>
		convertNonStandardValues(createBase(), properties, {
			foo: {
				name: "X-FOO",
				convert: ({ lines }) => lines.map((line) => line.value),
				schema: z.array(z.string()).max(1),
			},
		}),
	).toThrow();
});

it("Passes the last occurrence as line and every occurrence as lines to convert", () => {
	const properties: IcsUnknownProperty[] = [
		{ name: "X-FOO", value: "a" },
		{ name: "X-FOO", value: "b" },
	];

	const convert = jest.fn(() => "converted");

	convertNonStandardValues(createBase(), properties, {
		foo: { name: "X-FOO", convert },
	});

	expect(convert).toHaveBeenCalledTimes(1);
	expect(convert).toHaveBeenCalledWith({ line: properties[1], lines: properties });
});
