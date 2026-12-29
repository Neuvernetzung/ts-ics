import { compareAsc } from "date-fns/compareAsc";

import { convertIcsTimezone } from "@/lib/parse/components/timezone";
import type { IcsTimezone, IcsTimezoneProp } from "@/types";

import { extendTimezoneProps } from "./extendProps";
import { getTimezoneObjectOffset, isTimezoneResolvable } from "./getTimezone";
import { findTimezone, getTimezonePropAt } from "./transitions";

const newYork = [
	"BEGIN:VTIMEZONE",
	"TZID:Custom/New_York",
	"BEGIN:DAYLIGHT",
	"DTSTART:19670430T020000",
	"RRULE:FREQ=YEARLY;BYMONTH=4;BYDAY=-1SU;UNTIL=19730429T070000Z",
	"TZOFFSETFROM:-0500",
	"TZOFFSETTO:-0400",
	"END:DAYLIGHT",
	"BEGIN:STANDARD",
	"DTSTART:19671029T020000",
	"RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU;UNTIL=20061029T060000Z",
	"TZOFFSETFROM:-0400",
	"TZOFFSETTO:-0500",
	"END:STANDARD",
	"BEGIN:DAYLIGHT",
	"DTSTART:19740106T020000",
	"RDATE:19750223T020000",
	"TZOFFSETFROM:-0500",
	"TZOFFSETTO:-0400",
	"END:DAYLIGHT",
	"BEGIN:DAYLIGHT",
	"DTSTART:19760425T020000",
	"RRULE:FREQ=YEARLY;BYMONTH=4;BYDAY=-1SU;UNTIL=19860427T070000Z",
	"TZOFFSETFROM:-0500",
	"TZOFFSETTO:-0400",
	"END:DAYLIGHT",
	"BEGIN:DAYLIGHT",
	"DTSTART:19870405T020000",
	"RRULE:FREQ=YEARLY;BYMONTH=4;BYDAY=1SU;UNTIL=20060402T070000Z",
	"TZOFFSETFROM:-0500",
	"TZOFFSETTO:-0400",
	"END:DAYLIGHT",
	"BEGIN:DAYLIGHT",
	"DTSTART:20070311T020000",
	"RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
	"TZOFFSETFROM:-0500",
	"TZOFFSETTO:-0400",
	"END:DAYLIGHT",
	"BEGIN:STANDARD",
	"DTSTART:20071104T020000",
	"RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
	"TZOFFSETFROM:-0400",
	"TZOFFSETTO:-0500",
	"END:STANDARD",
	"BEGIN:DAYLIGHT",
	"DTSTART:19500402T020000",
	"RRULE:FREQ=YEARLY;BYMONTH=4;BYDAY=1SU;COUNT=3",
	"TZOFFSETFROM:-0500",
	"TZOFFSETTO:-0400",
	"END:DAYLIGHT",
	"END:VTIMEZONE",
].join("\r\n");

const parseTimezone = (): IcsTimezone =>
	convertIcsTimezone(undefined, newYork) as IcsTimezone;

/** The implementation before #279: expand up to `date` and scan, on every call. */
const naivePropAt = (timezone: IcsTimezone, date: Date) => {
	const sorted = extendTimezoneProps(date, timezone.props).sort((a, b) =>
		compareAsc(a.start.value, b.start.value),
	);

	for (let i = sorted.length - 1; i >= 0; i -= 1)
		if (date >= sorted[i].start.value) return sorted[i];
};

const offsetAt = (prop?: IcsTimezoneProp) => prop?.offsetTo;

it("matches the uncached lookup across transitions, gaps and the range before the first onset", () => {
	const timezone = parseTimezone();

	const dates: Date[] = [];

	for (let year = 1945; year <= 2040; year += 1)
		for (const month of [0, 2, 3, 4, 9, 10, 11])
			dates.push(new Date(Date.UTC(year, month, 3, 7, 30)));

	// Exactly on and right before transitions.
	for (const prop of extendTimezoneProps(
		new Date(Date.UTC(2040, 0)),
		timezone.props,
	)) {
		dates.push(prop.start.value, new Date(prop.start.value.getTime() - 1));
	}

	for (const date of dates)
		expect([date, offsetAt(getTimezonePropAt(timezone, date))]).toEqual([
			date,
			offsetAt(naivePropAt(timezone, date)),
		]);

	expect(
		getTimezonePropAt(timezone, new Date(Date.UTC(1949, 0))),
	).toBeUndefined();
	// Compares a few thousand dates against the uncached lookup, which takes seconds when the
	// other test files run in parallel.
}, 30_000);

it("returns the same prop as the uncached lookup", () => {
	const timezone = parseTimezone();
	const date = new Date(Date.UTC(1975, 2, 1));

	expect(getTimezonePropAt(timezone, date)).toEqual(
		naivePropAt(timezone, date),
	);
});

it("extends open-ended RRULEs for dates past the cached horizon", () => {
	const timezone = parseTimezone();

	getTimezonePropAt(timezone, new Date(Date.UTC(2024, 0)));

	for (const date of [
		new Date(Date.UTC(2150, 2, 1)),
		new Date(Date.UTC(2150, 6, 1)),
		new Date(Date.UTC(2150, 11, 1)),
	])
		expect(offsetAt(getTimezonePropAt(timezone, date))).toBe(
			offsetAt(naivePropAt(timezone, date)),
		);
});

it("recomputes when the props of a timezone change", () => {
	const timezone = parseTimezone();
	const date = new Date(Date.UTC(2024, 6, 1));

	expect(getTimezoneObjectOffset(date, timezone.id.value, [timezone])?.offset).toBe(
		"-0400",
	);

	timezone.props.push({
		type: "STANDARD",
		start: { value: new Date(Date.UTC(2024, 5, 1)) },
		offsetFrom: { value: "-0400" },
		offsetTo: { value: "-0300" },
	});

	expect(getTimezoneObjectOffset(date, timezone.id.value, [timezone])?.offset).toBe(
		"-0300",
	);

	timezone.props = timezone.props.filter((prop) => prop.offsetTo.value !== "-0300");

	expect(getTimezoneObjectOffset(date, timezone.id.value, [timezone])?.offset).toBe(
		"-0400",
	);
});

it("finds timezones added to the array after the first lookup, first match wins", () => {
	const first = parseTimezone();
	const timezones: IcsTimezone[] = [first];

	expect(findTimezone("Custom/New_York", timezones)).toBe(first);
	expect(findTimezone("Other/Zone", timezones)).toBeUndefined();

	const other = { ...parseTimezone(), id: { value: "Other/Zone" } };
	const duplicate = parseTimezone();
	timezones.push(other, duplicate);

	expect(findTimezone("Other/Zone", timezones)).toBe(other);
	expect(findTimezone("Custom/New_York", timezones)).toBe(first);

	timezones[0] = duplicate;

	expect(findTimezone("Custom/New_York", timezones)).toBe(duplicate);
});

it("isTimezoneResolvable agrees with getTimezoneObjectOffset", () => {
	const timezones = [parseTimezone()];

	for (const [date, tzid] of [
		[new Date(Date.UTC(2024, 0)), "Custom/New_York"],
		[new Date(Date.UTC(1900, 0)), "Custom/New_York"],
		[new Date(Date.UTC(2024, 0)), "Europe/Berlin"],
		[new Date(Date.UTC(2024, 0)), "Foo/Bar"],
	] as const)
		expect(isTimezoneResolvable(date, tzid, timezones)).toBe(
			!!getTimezoneObjectOffset(date, tzid, timezones),
		);
});
