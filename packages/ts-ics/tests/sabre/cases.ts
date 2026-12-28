import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { CRLF_BREAK } from "@/constants/symbols";

// #296: the tests hand what they parse and generate to sabre/vobject, an implementation
// independent of ts-ics. `npm run test:sabre` sets SABRE_CASES_DIR, runs the tests, then
// `validate.php` reads every case: the generated text must pass sabre's validator, and sabre
// must read the same values and parameters from it as from the input.

const casesDir = process.env.SABRE_CASES_DIR;

const CALENDAR_START = [
	"BEGIN:VCALENDAR",
	"VERSION:2.0",
	"PRODID:-//ts-ics//sabre//EN",
];

/** The lines a component needs around it to form a calendar sabre can read. */
const WRAPPERS: Record<string, [string[], string[]]> = {
	VCALENDAR: [[], []],
	VEVENT: [CALENDAR_START, ["END:VCALENDAR"]],
	VTODO: [CALENDAR_START, ["END:VCALENDAR"]],
	VJOURNAL: [CALENDAR_START, ["END:VCALENDAR"]],
	VFREEBUSY: [CALENDAR_START, ["END:VCALENDAR"]],
	VTIMEZONE: [CALENDAR_START, ["END:VCALENDAR"]],
	STANDARD: [
		[...CALENDAR_START, "BEGIN:VTIMEZONE", "TZID:America/New_York"],
		["END:VTIMEZONE", "END:VCALENDAR"],
	],
	DAYLIGHT: [
		[...CALENDAR_START, "BEGIN:VTIMEZONE", "TZID:America/New_York"],
		["END:VTIMEZONE", "END:VCALENDAR"],
	],
	VALARM: [
		[
			...CALENDAR_START,
			"BEGIN:VEVENT",
			"UID:sabre@example.com",
			"DTSTAMP:19970901T130000Z",
			"DTSTART:19970903T163000Z",
		],
		["END:VEVENT", "END:VCALENDAR"],
	],
};

const wrap = (component: string, ics: string) => {
	const wrapper = WRAPPERS[component];
	if (!wrapper) throw new Error(`No wrapper for ${component}`);
	const [before, after] = wrapper;
	return [...before, ics.replace(/(\r\n)+$/, ""), ...after, ""].join(
		CRLF_BREAK,
	);
};

export type SabreCase = {
	/** The component to compare, e.g. `VEVENT`; the first of that name in the calendar. */
	component: string;
	/**
	 * The property to compare. Without one, the whole component and its sub-components are
	 * compared, apart from the properties in `added`.
	 */
	property?: string;
	/** Properties the generator adds to the component, which the input lacks. */
	added?: string[];
	input: string;
	generated: string;
	/** Why sabre reads different values from both, for a known deviation. */
	differs?: string;
};

let counter = 0;

/** Keeps a case for sabre/vobject, when `npm run test:sabre` asks for them. */
export const recordSabreCase = ({ input, generated, ...rest }: SabreCase) => {
	if (!casesDir) return;

	mkdirSync(casesDir, { recursive: true });
	const name = `${process.pid}-${++counter}`;
	writeFileSync(
		join(casesDir, `${name}.json`),
		JSON.stringify({
			test: expect.getState().currentTestName,
			...rest,
			input: wrap(rest.component, input),
			generated: wrap(rest.component, generated),
		}),
	);
};
