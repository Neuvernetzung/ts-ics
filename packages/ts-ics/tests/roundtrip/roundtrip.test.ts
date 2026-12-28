import { readFileSync } from "node:fs";

import { generateIcsCalendar } from "@/lib/generate/components/calendar";
import { convertIcsCalendar } from "@/lib/parse/components/calendar";
import { generateIcsEvent } from "@/lib/generate/components/event";
import { convertIcsEvent } from "@/lib/parse/components/event";
import type { Line } from "@/types";
import { readTreeWithIcalJs } from "../conformance/components";

// Real-world calendars carry many X- and IANA properties and parameters (#285).
// Everything must survive parse → generate → parse unchanged.

const readFixture = (name: string) =>
	readFileSync(`${__dirname}/fixtures/${name}`, "utf8");

const fixtures = ["google.ics", "outlook.ics", "apple.ics", "nextcloud.ics"];

it.each(fixtures)("Round trips %s without losing content", (name) => {
	const parsed = convertIcsCalendar(undefined, readFixture(name));

	const generated = generateIcsCalendar(parsed);
	const reparsed = convertIcsCalendar(undefined, generated);

	expect(reparsed).toEqual(parsed);
	// A second pass produces the same text.
	expect(generateIcsCalendar(reparsed)).toBe(generated);
});

// #296: ical.js, an implementation independent of ts-ics, reads the same content from the
// generated text as from the original.
it.each(fixtures)(
	"Generates %s so that ical.js reads the same content",
	(name) => {
		const original = readFixture(name);
		const generated = generateIcsCalendar(
			convertIcsCalendar(undefined, original),
		);

		const expected = readTreeWithIcalJs(original);
		const { name: names, ...properties } =
			readTreeWithIcalJs(generated).properties;

		// Every fixture names its calendar only with X-WR-CALNAME, which the generator also writes as NAME (RFC 7986 §5.1).
		expect(expected.properties.name).toBeUndefined();
		expect(names?.map(({ value }) => value)).toEqual(
			expected.properties["x-wr-calname"]?.map(({ value }) => value),
		);

		expect({ ...readTreeWithIcalJs(generated), properties }).toEqual(expected);
	},
);

it("Round trips the X- and IANA content of a Google calendar", () => {
	const generated = generateIcsCalendar(
		convertIcsCalendar(undefined, readFixture("google.ics")),
	);

	const unfolded = generated.replace(/\r\n /g, "");

	expect(unfolded).toContain("CALSCALE:GREGORIAN");
	expect(unfolded).toContain("X-WR-TIMEZONE:Europe/Berlin");
	expect(unfolded).toContain("X-WR-CALDESC:Shared team calendar");
	expect(unfolded).toContain("X-LIC-LOCATION:Europe/Berlin");
	expect(unfolded).toContain(
		"X-GOOGLE-CONFERENCE:https://meet.google.com/abc-defg-hij",
	);
	expect(unfolded).toContain(
		"CONFERENCE;VALUE=URI;FEATURE=VIDEO;LABEL=Google Meet:https://meet.google.com/abc-defg-hij",
	);
	expect(unfolded).toMatch(
		/ATTENDEE;[^\r]*X-NUM-GUESTS=0[^\r]*:mailto:jane@example\.com/i,
	);
});

it("Round trips the X- content of an Outlook calendar", () => {
	const generated = generateIcsCalendar(
		convertIcsCalendar(undefined, readFixture("outlook.ics")),
	);

	const unfolded = generated.replace(/\r\n /g, "");

	expect(unfolded).toContain("X-MS-OLK-FORCEINSPECTOROPEN:TRUE");
	expect(unfolded).toContain("X-MICROSOFT-CDO-BUSYSTATUS:TENTATIVE");
	expect(unfolded).toContain(
		'X-MICROSOFT-LOCATIONS:[{"DisplayName":"Raum 1.01"\\,"LocationAnnotation":""}]',
	);
	expect(unfolded).toMatch(
		/ATTENDEE;[^\r]*X-MS-OLK-SENDER="mailto:max@example\.com"[^\r]*:mailto:erika@example\.com/i,
	);
});

it("Round trips the X- content of an Apple calendar", () => {
	const generated = generateIcsCalendar(
		convertIcsCalendar(undefined, readFixture("apple.ics")),
	);

	const unfolded = generated.replace(/\r\n /g, "");

	expect(unfolded).toContain("X-APPLE-CALENDAR-COLOR:#E1152E");
	expect(unfolded).toContain(
		"RELATED-TO;RELTYPE=X-CALENDARSERVER-RECURRENCE-SET:A6123446-992C-4D34-841D-7B555A4F997E",
	);
	expect(unfolded).toContain(
		'X-APPLE-STRUCTURED-LOCATION;VALUE=URI;X-ADDRESS="One Apple Park Way, Cupertino";X-APPLE-RADIUS=141.1;X-TITLE=Apple Park:geo:37.334722,-122.008889',
	);
	expect(unfolded).toContain("X-APPLE-DEFAULT-ALARM:TRUE");
	expect(unfolded).toContain("ACKNOWLEDGED:20241008T050000Z");
	expect(unfolded).toContain("UID:32128BB8-0320-491F-A155-796740912369");
});

it("Round trips a repeated configured X- property (#322)", () => {
	const event = [
		"BEGIN:VEVENT",
		"UID:19970901T130000Z-123401@example.com",
		"DTSTAMP:19970901T130000Z",
		"DTSTART:19970903T163000Z",
		"DTEND:19970903T190000Z",
		"X-FOO:a",
		"X-FOO;X-BAR=baz:b",
		"END:VEVENT",
	].join("\r\n");

	const parsed = convertIcsEvent(undefined, event, {
		nonStandard: {
			foo: {
				name: "X-FOO",
				convert: ({ lines }) =>
					lines.map((line) => ({ value: line.value, options: line.options })),
			},
		},
	});

	expect(parsed.nonStandard?.foo).toEqual([
		{ value: "a", options: undefined },
		{ value: "b", options: { "X-BAR": "baz" } },
	]);

	const generated = generateIcsEvent(parsed, {
		nonStandard: { foo: { name: "X-FOO", generate: (lines: Line[]) => lines } },
	});

	expect(generated).toContain("X-FOO:a\r\nX-FOO;X-BAR=baz:b\r\n");
});
