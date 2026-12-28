import ICAL from "ical.js";

import {
	VALARM_TO_KEYS,
	VCALENDAR_TO_KEYS,
	VEVENT_TO_KEYS,
	VFREEBUSY_TO_KEYS,
	VJOURNAL_TO_KEYS,
	VTIMEZONE_PROP_TO_KEYS,
	VTIMEZONE_TO_KEYS,
	VTODO_TO_KEYS,
} from "@/constants";
import {
	convertIcsAlarm,
	convertIcsCalendar,
	convertIcsEvent,
	convertIcsFreeBusy,
	convertIcsJournal,
	convertIcsTimezone,
	convertIcsTimezoneProp,
	convertIcsTodo,
	generateIcsAlarm,
	generateIcsCalendar,
	generateIcsEvent,
	generateIcsFreeBusy,
	generateIcsJournal,
	generateIcsTimezone,
	generateIcsTimezoneProp,
	generateIcsTodo,
} from "@/lib";
import type {
	IcsAlarm,
	IcsCalendar,
	IcsEvent,
	IcsFreeBusy,
	IcsJournal,
	IcsTimezone,
	IcsTimezoneProp,
	IcsTodo,
} from "@/types";
import { CRLF_BREAK } from "@/constants/symbols";
import type { ComponentId, PropertyName } from "./matrix";

/** How the conformance tests reach the parser and generator of one component. */
type ComponentApi = {
	/** The properties every instance needs, as content lines. */
	base: string[];
	/** Sub-components every instance needs. */
	children?: string[];
	/** The object key of each property, as the library maps them. */
	keys: Record<string, string>;
	parse: (ics: string) => Record<string, unknown>;
	generate: (value: Record<string, unknown>) => string;
};

const standard = [
	"BEGIN:STANDARD",
	"DTSTART:19671029T020000",
	"TZOFFSETFROM:-0400",
	"TZOFFSETTO:-0500",
	"END:STANDARD",
];

type Untyped = Record<string, unknown>;

export const COMPONENT_APIS: Record<ComponentId, ComponentApi> = {
	VCALENDAR: {
		base: ["VERSION:2.0", "PRODID:-//ts-ics//conformance//EN"],
		keys: VCALENDAR_TO_KEYS,
		parse: (ics) => convertIcsCalendar(undefined, ics),
		generate: (value) => generateIcsCalendar(value as IcsCalendar),
	},
	VEVENT: {
		base: [
			"UID:conformance@example.com",
			"DTSTAMP:19970901T130000Z",
			"DTSTART:19970903T163000Z",
		],
		keys: VEVENT_TO_KEYS,
		parse: (ics) => convertIcsEvent(undefined, ics) as Untyped,
		generate: (value) => generateIcsEvent(value as IcsEvent),
	},
	VTODO: {
		base: ["UID:conformance@example.com", "DTSTAMP:19970901T130000Z"],
		keys: VTODO_TO_KEYS,
		parse: (ics) => convertIcsTodo(undefined, ics) as Untyped,
		generate: (value) => generateIcsTodo(value as IcsTodo),
	},
	VJOURNAL: {
		base: ["UID:conformance@example.com", "DTSTAMP:19970901T130000Z"],
		keys: VJOURNAL_TO_KEYS,
		parse: (ics) => convertIcsJournal(undefined, ics),
		generate: (value) => generateIcsJournal(value as IcsJournal),
	},
	VFREEBUSY: {
		base: ["UID:conformance@example.com", "DTSTAMP:19970901T130000Z"],
		keys: VFREEBUSY_TO_KEYS,
		parse: (ics) => convertIcsFreeBusy(undefined, ics),
		generate: (value) => generateIcsFreeBusy(value as IcsFreeBusy),
	},
	VTIMEZONE: {
		base: ["TZID:America/New_York"],
		children: standard,
		keys: VTIMEZONE_TO_KEYS,
		parse: (ics) => convertIcsTimezone(undefined, ics),
		generate: (value) => generateIcsTimezone(value as IcsTimezone),
	},
	STANDARD: {
		base: standard.slice(1, -1),
		keys: VTIMEZONE_PROP_TO_KEYS,
		parse: (ics) => convertIcsTimezoneProp(undefined, ics),
		generate: (value) => generateIcsTimezoneProp(value as IcsTimezoneProp),
	},
	DAYLIGHT: {
		base: ["DTSTART:19870405T020000", "TZOFFSETFROM:-0500", "TZOFFSETTO:-0400"],
		keys: VTIMEZONE_PROP_TO_KEYS,
		parse: (ics) => convertIcsTimezoneProp(undefined, ics),
		generate: (value) => generateIcsTimezoneProp(value as IcsTimezoneProp),
	},
	"VALARM:AUDIO": {
		base: ["ACTION:AUDIO", "TRIGGER:-PT15M"],
		keys: VALARM_TO_KEYS,
		parse: (ics) => convertIcsAlarm(undefined, ics) as Untyped,
		generate: (value) => generateIcsAlarm(value as IcsAlarm),
	},
	"VALARM:DISPLAY": {
		base: ["ACTION:DISPLAY", "TRIGGER:-PT15M", "DESCRIPTION:Reminder"],
		keys: VALARM_TO_KEYS,
		parse: (ics) => convertIcsAlarm(undefined, ics) as Untyped,
		generate: (value) => generateIcsAlarm(value as IcsAlarm),
	},
	"VALARM:EMAIL": {
		base: [
			"ACTION:EMAIL",
			"TRIGGER:-PT15M",
			"DESCRIPTION:Reminder",
			"SUMMARY:Reminder",
			"ATTENDEE:mailto:reminder@example.com",
		],
		keys: VALARM_TO_KEYS,
		parse: (ics) => convertIcsAlarm(undefined, ics) as Untyped,
		generate: (value) => generateIcsAlarm(value as IcsAlarm),
	},
};

export const nameOf = (line: string) =>
	line.slice(0, line.search(/[;:]/)).toUpperCase();

/**
 * A component of the given kind with `lines` in place of every base line of the same
 * properties, so a required property can be replaced by the one under test.
 */
export const buildComponent = (
	name: string,
	api: ComponentApi,
	lines: string[],
) => {
	const replaced = new Set(lines.map(nameOf));

	return [
		`BEGIN:${name}`,
		...api.base.filter((line) => !replaced.has(nameOf(line))),
		...lines,
		...(api.children ?? []),
		`END:${name}`,
		"",
	].join(CRLF_BREAK);
};

/** The object key the library stores a property under. */
export const objectKeyOf = (api: ComponentApi, property: PropertyName) => {
	const key = Object.entries(api.keys).find(
		([, name]) => name === property,
	)?.[0];
	if (!key) throw new Error(`No object key for ${property}`);
	return key;
};

type JCalProperty = [string, Record<string, unknown>, string, ...unknown[]];

/** One value of a property line as ical.js reads it, with its parameters and type. */
export type ReadValue = {
	params: Record<string, unknown>;
	type: string;
	value: unknown;
};

/**
 * Values that are equal by their value type, written in one form: ical.js keeps
 * durations and recurrence rules as written.
 */
const normalize = (type: string, value: unknown): unknown => {
	if (type === "duration" && typeof value === "string")
		return ICAL.Duration.fromString(value).toSeconds();
	if (type === "period" && Array.isArray(value)) {
		const [start, end] = value as [string, string];
		return [
			start,
			end.includes("P") ? ICAL.Duration.fromString(end).toSeconds() : end,
		];
	}
	if (type === "recur" && typeof value === "object" && value !== null)
		return Object.fromEntries(
			Object.entries(value).sort(([a], [b]) => a.localeCompare(b)),
		);
	return value;
};

/**
 * Every value of every line of a property at the top level of `ics`, read by ical.js, an
 * implementation independent of ts-ics (#296).
 */
export const readWithIcalJs = (
	ics: string | ICAL.Component,
	property: string,
): ReadValue[] => {
	const component =
		typeof ics === "string"
			? new ICAL.Component(ICAL.parse(ics) as unknown as unknown[])
			: ics;

	return component.getAllProperties(property.toLowerCase()).flatMap((prop) => {
		const [, params, type, ...values] = prop.toJSON() as JCalProperty;
		// `VALUE` is the type ical.js reports, written or not.
		const { value: _, ...rest } = params;
		return values.map((value) => ({
			params: rest,
			type,
			value: normalize(type, value),
		}));
	});
};

/** A component as ical.js reads it: its values by property name, and its sub-components. */
export type ReadComponent = {
	name: string;
	properties: Record<string, ReadValue[]>;
	components: ReadComponent[];
};

const readComponent = (component: ICAL.Component): ReadComponent => {
	const names = [
		...new Set(component.getAllProperties().map((prop) => prop.name)),
	].sort();

	return {
		name: component.name,
		properties: Object.fromEntries(
			names.map((name) => [name, readWithIcalJs(component, name)]),
		),
		components: component.getAllSubcomponents().map(readComponent),
	};
};

/**
 * Every component of `ics` as ical.js reads it. Properties are grouped by name, as their order
 * carries no meaning (RFC 5545 §3.6), while the values of one property keep theirs.
 */
export const readTreeWithIcalJs = (ics: string) =>
	readComponent(new ICAL.Component(ICAL.parse(ics) as unknown as unknown[]));

/** The unfolded content lines of a property at the top level of `ics`. */
export const topLevelLines = (ics: string, property: string) => {
	const lines = ics.replace(/\r\n[ \t]/g, "").split(CRLF_BREAK);
	let depth = 0;

	return lines.filter((line) => {
		const name = nameOf(line);
		if (name === "BEGIN") depth++;
		if (name === "END") depth--;
		return depth === 1 && name === property;
	});
};
