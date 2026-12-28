import {
	alarmActionTypes,
	attendeeCalendarUserTypes,
	attendeePartStatusTypes,
	attendeeRoleTypes,
	classTypes,
	conferenceFeatures,
	freeBusyTypes,
	imageDisplayTypes,
	relationTypes,
} from "@/types";
import {
	buildComponent,
	COMPONENT_APIS,
	nameOf,
	objectKeyOf,
	parametersOf,
	topLevelLines,
} from "./components";
import { recordSabreCase } from "../sabre/cases";
import {
	COMPONENTS,
	type ComponentId,
	type ComponentSpec,
	examplesOf,
	isMultiple,
	PARAMETERS,
	type ParameterName,
	PROPERTIES,
	type PropertyName,
	REGISTRIES,
	VALUE_PARAMETERS,
} from "./matrix";

// #296: tests generated from the property matrix of RFC 5545 (and RFC 7986) in `matrix.ts`.
// For every component and property: the library has a typed field for it, parses it,
// generates it, round trips it, keeps every line of it, and keeps its parameters.
// `npm run test:sabre` also hands every round trip to sabre/vobject, an implementation
// independent of ts-ics: it validates the generated text and checks that it reads the same
// values and parameters from it as from the input (see `tests/sabre`).

/** Where ts-ics knowingly goes beyond the matrix: properties it reads in components that do not allow them. */
const EXTRA_PROPERTIES: Partial<Record<ComponentId, PropertyName[]>> = {
	// RFC 5545 §3.6.3 allows neither GEO nor (RFC 7986 §5.11) CONFERENCE in a VJOURNAL.
	VJOURNAL: ["GEO", "CONFERENCE"],
};

/**
 * Examples whose values ts-ics does not keep yet, with the reason. sabre/vobject expects them to
 * differ, so it reports a fix, after which the entry can go.
 */
const KNOWN_DEVIATIONS: Record<string, string> = {
	// A floating DATE-TIME (RFC 5545 §3.3.5, form 1) is read as UTC and written with `Z` (#293).
	"DTSTART:19980118T230000": "floating time written in UTC",
	"DTEND:19980119T030000": "floating time written in UTC",
};

/** Sub-components, which the key maps list next to properties. */
const CHILD_KEYS = ["ALARM"];

const cardinalityOf = (spec: ComponentSpec, property: PropertyName) => {
	const cardinality = spec.properties[property];
	if (!cardinality) throw new Error(`${spec.name} has no ${property}`);
	return cardinality;
};

const componentIds = Object.keys(COMPONENTS) as ComponentId[];

/** Every (component, property) pair of the matrix. */
const pairs = componentIds.flatMap((id) => {
	const spec: ComponentSpec = COMPONENTS[id];
	return (Object.keys(spec.properties) as PropertyName[]).map((property) => ({
		id,
		spec,
		property,
	}));
});

/** The lines a property needs besides itself: the other one of a pair that occurs together. */
const companions = (spec: ComponentSpec, property: PropertyName) =>
	(spec.together ?? []).flatMap(([a, b]) => {
		const other = a === property ? b : b === property ? a : undefined;
		return other ? [examplesOf(spec, other)[0]] : [];
	});

/** Parses `lines` in a component, generates it again, and hands both to sabre/vobject. */
const roundTrip = (id: ComponentId, lines: string[], property: string) => {
	const api = COMPONENT_APIS[id];
	const component = COMPONENTS[id].name;
	const input = buildComponent(component, api, lines);
	const parsed = api.parse(input);
	const generated = api.generate(parsed);

	recordSabreCase({
		component,
		property,
		input,
		generated,
		differs: lines.map((line) => KNOWN_DEVIATIONS[line]).find(Boolean),
	});

	return { api, input, parsed, generated };
};

/** The value of a parameter on the first line of a property at the top level of `ics`. */
const parameterOf = (ics: string, property: string, parameter: string) => {
	const [line] = topLevelLines(ics, property);
	return line === undefined ? undefined : parametersOf(line)[parameter];
};

const withParameter = (line: string, parameter: string) => {
	const at = nameOf(line).length;
	return `${line.slice(0, at)};${parameter}${line.slice(at)}`;
};

describe("The matrix", () => {
	it.each(pairs)(
		"has valid examples of $property in $id",
		({ spec, property }) => {
			const examples = examplesOf(spec, property);
			for (const example of examples) expect(nameOf(example)).toBe(property);
			// The first example takes the parameter tests, so it carries none but a required VALUE.
			const first = examples[0].slice(0, examples[0].search(":"));
			for (const parameter of PROPERTIES[property].parameters)
				if (parameter !== "VALUE")
					expect(first).not.toContain(`;${parameter}=`);
		},
	);

	it.each(Object.entries(PROPERTIES))(
		"has an example of %s for every parameter that changes how the value is read",
		(_, spec) => {
			for (const parameter of spec.parameters.filter((p) =>
				(VALUE_PARAMETERS as readonly string[]).includes(p),
			))
				expect(spec.examples.some((e) => e.includes(`;${parameter}=`))).toBe(
					true,
				);
		},
	);

	it.each(
		pairs.filter(({ spec, property }) =>
			isMultiple(cardinalityOf(spec, property)),
		),
	)("has two different examples of $property in $id", ({ spec, property }) => {
		const examples = examplesOf(spec, property);
		expect(new Set(examples).size).toBe(examples.length);
		expect(examples.length).toBeGreaterThanOrEqual(2);
	});

	it("uses every registered property, parameter and value type", () => {
		const used = new Set(pairs.map(({ property }) => property));
		expect(REGISTRIES.properties.filter((p) => !used.has(p))).toEqual([]);

		const parameters = new Set<string>(
			Object.values(PROPERTIES).flatMap(({ parameters }) => parameters),
		);
		expect(REGISTRIES.parameters.filter((p) => !parameters.has(p))).toEqual([]);

		const valueTypes = new Set<string>(
			Object.values(PROPERTIES).flatMap(({ valueTypes }) => valueTypes),
		);
		// No property of RFC 5545 or RFC 7986 has a BOOLEAN or TIME value.
		expect(REGISTRIES.valueTypes.filter((t) => !valueTypes.has(t))).toEqual([
			"BOOLEAN",
			"TIME",
		]);
	});
});

describe("Registries (RFC 5545 §8.3, RFC 7986 §9)", () => {
	it.each([
		[
			"calendar user types",
			REGISTRIES.calendarUserTypes,
			attendeeCalendarUserTypes,
		],
		["free/busy types", REGISTRIES.freeBusyTypes, freeBusyTypes],
		[
			"participation statuses",
			REGISTRIES.participationStatuses,
			attendeePartStatusTypes,
		],
		["relationship types", REGISTRIES.relationshipTypes, relationTypes],
		["participation roles", REGISTRIES.participationRoles, attendeeRoleTypes],
		["alarm actions", REGISTRIES.actions, alarmActionTypes],
		["classifications", REGISTRIES.classifications, classTypes],
		["display types", REGISTRIES.displayTypes, imageDisplayTypes],
		["feature types", REGISTRIES.featureTypes, conferenceFeatures],
	] as const)(
		"exports every registered value of %s",
		(_, registered, exported) => {
			expect([...exported].sort()).toEqual([...registered].sort());
		},
	);

	const registeredValues: [
		string,
		ComponentId,
		string,
		ParameterName | undefined,
		readonly string[],
	][] = [
		[
			"CUTYPE",
			"VEVENT",
			"ATTENDEE:mailto:a@example.com",
			"CUTYPE",
			REGISTRIES.calendarUserTypes,
		],
		[
			"FBTYPE",
			"VFREEBUSY",
			"FREEBUSY:19970308T160000Z/PT8H30M",
			"FBTYPE",
			REGISTRIES.freeBusyTypes,
		],
		[
			"PARTSTAT",
			"VTODO",
			"ATTENDEE:mailto:a@example.com",
			"PARTSTAT",
			REGISTRIES.participationStatuses,
		],
		[
			"RELTYPE",
			"VEVENT",
			"RELATED-TO:a@example.com",
			"RELTYPE",
			REGISTRIES.relationshipTypes,
		],
		[
			"ROLE",
			"VEVENT",
			"ATTENDEE:mailto:a@example.com",
			"ROLE",
			REGISTRIES.participationRoles,
		],
		[
			"DISPLAY",
			"VEVENT",
			"IMAGE;VALUE=URI:http://example.com/a.png",
			"DISPLAY",
			REGISTRIES.displayTypes,
		],
		[
			"FEATURE",
			"VEVENT",
			"CONFERENCE;VALUE=URI:tel:+1-412-555-0123",
			"FEATURE",
			REGISTRIES.featureTypes,
		],
		["CLASS", "VEVENT", "CLASS", undefined, REGISTRIES.classifications],
	];

	it.each(registeredValues)(
		"round trips every registered %s value",
		(_, id, line, parameter, values) => {
			for (const value of values) {
				const lines =
					parameter === undefined
						? [`${line}:${value}`]
						: [withParameter(line, `${parameter}=${value}`)];
				const property = nameOf(lines[0]);
				const { generated } = roundTrip(id, lines, property);
				if (parameter === undefined)
					expect(topLevelLines(generated, property)).toEqual([lines[0]]);
				else expect(parameterOf(generated, property, parameter)).toBe(value);
			}
		},
	);

	it.each(REGISTRIES.actions)(
		"round trips a VALARM with ACTION:%s",
		(action) => {
			const { generated } = roundTrip(
				`VALARM:${action}` as ComponentId,
				[],
				"ACTION",
			);
			expect(topLevelLines(generated, "ACTION")).toEqual([`ACTION:${action}`]);
		},
	);
});

describe.each(componentIds)("%s", (id) => {
	const spec: ComponentSpec = COMPONENTS[id];
	const api = COMPONENT_APIS[id];
	const properties = Object.keys(spec.properties) as PropertyName[];

	it("has a typed field for every property it allows, and no other", () => {
		const typed = Object.values(api.keys).filter(
			(name) => !CHILD_KEYS.includes(name),
		);
		// The variants of VALARM share one type, so each covers only its own properties.
		const others =
			spec.name === "VALARM"
				? typed.filter((name) => properties.includes(name as PropertyName))
				: typed;

		expect([...others].sort()).toEqual(
			[...properties, ...(EXTRA_PROPERTIES[id] ?? [])].sort(),
		);
	});

	describe.each(properties)("%s", (property) => {
		const cardinality = cardinalityOf(spec, property);
		const examples = examplesOf(spec, property);
		const key = objectKeyOf(api, property);
		const extra = companions(spec, property);

		it.each(examples)("parses, generates and round trips %s", (example) => {
			const { parsed, generated } = roundTrip(
				id,
				[example, ...extra],
				property,
			);

			expect(parsed[key]).toBeDefined();
			expect(topLevelLines(generated, property)).not.toHaveLength(0);

			const reparsed = api.parse(generated);
			expect(reparsed).toEqual(parsed);
			expect(api.generate(reparsed)).toBe(generated);
		});

		if (isMultiple(cardinality)) {
			it("keeps every line", () => {
				const { api, parsed, generated } = roundTrip(
					id,
					[...examples, ...extra],
					property,
				);

				expect(Array.isArray(parsed[key])).toBe(true);
				expect(api.parse(generated)).toEqual(parsed);
			});
		} else {
			it("is written once", () => {
				const { generated } = roundTrip(id, [examples[0], ...extra], property);

				expect(topLevelLines(generated, property)).toHaveLength(1);
			});
		}

		const parameters = [
			...PROPERTIES[property].parameters
				.filter((p) => !(VALUE_PARAMETERS as readonly string[]).includes(p))
				.map((p) => `${p}=${PARAMETERS[p].example}`),
			// Every property allows iana-param and x-param (RFC 5545 §3.2).
			"X-CONFORMANCE=yes",
			'CONFORMANCE-TEST="a;b"',
		];

		it.each(parameters)("keeps the parameter %s", (parameter) => {
			const line = withParameter(examples[0], parameter);
			const { generated } = roundTrip(id, [line, ...extra], property);

			const name = nameOf(`${parameter}:`);
			expect(parameterOf(generated, property, name)).toBe(
				parametersOf(line)[name],
			);
		});
	});
});
