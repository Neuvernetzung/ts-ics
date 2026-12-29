import { addYears } from "date-fns/addYears";

import type { IcsTimezone, IcsTimezoneProp } from "@/types";

import { extendTimezoneProps } from "./extendProps";

/** How far past the requested date the transitions of open-ended RRULEs are expanded at once. */
const HORIZON_YEARS = 50;

type TimezoneLookup = { length: number; byId: Map<string, IcsTimezone> };

const lookupCache = new WeakMap<IcsTimezone[], TimezoneLookup>();

/**
 * Finds the `VTIMEZONE` with the given `TZID` through a `Map` cached per `timezones` array (#279).
 * The map is rebuilt when the array length changes or an entry no longer matches.
 */
export const findTimezone = (
	tzid: string,
	timezones?: IcsTimezone[],
): IcsTimezone | undefined => {
	if (!timezones || timezones.length === 0) return;

	let lookup = lookupCache.get(timezones);

	if (lookup && lookup.length === timezones.length) {
		const timezone = lookup.byId.get(tzid);

		if (!timezone) return;
		if (timezone.id.value === tzid && timezones.includes(timezone)) return timezone;
	}

	const byId = new Map<string, IcsTimezone>();

	// First match wins, like `Array.prototype.find`.
	for (const timezone of timezones)
		if (!byId.has(timezone.id.value)) byId.set(timezone.id.value, timezone);

	lookup = { length: timezones.length, byId };
	lookupCache.set(timezones, lookup);

	return byId.get(tzid);
};

type Transitions = {
	/** Props the transitions were computed from, to detect a replaced or changed `props` array. */
	props: IcsTimezoneProp[];
	/** Transitions are complete up to (and including) this instant. */
	horizon: number;
	/** Onset instants in ascending order, parallel to `transitionProps`. */
	starts: number[];
	transitionProps: IcsTimezoneProp[];
};

const transitionCache = new WeakMap<IcsTimezone, Transitions>();

const sameProps = (a: IcsTimezoneProp[], b: IcsTimezoneProp[]) =>
	a.length === b.length && a.every((prop, i) => prop === b[i]);

/** Whether a prop's onsets depend on how far they are expanded (an RRULE without UNTIL). */
const isOpenEnded = (prop: IcsTimezoneProp) =>
	!!prop.recurrenceRule && !prop.recurrenceRule.until;

const computeTransitions = (timezone: IcsTimezone, date: Date): Transitions => {
	const horizon = addYears(date, HORIZON_YEARS);

	// Same expansion and order as before (#279): props in order, then stable sort by onset.
	const expanded = extendTimezoneProps(horizon, timezone.props)
		.map((prop, index) => ({ prop, index, start: prop.start.value.getTime() }))
		.sort((a, b) => a.start - b.start || a.index - b.index);

	return {
		props: [...timezone.props],
		horizon: timezone.props.some(isOpenEnded)
			? horizon.getTime()
			: Number.POSITIVE_INFINITY,
		starts: expanded.map(({ start }) => start),
		transitionProps: expanded.map(({ prop }) => prop),
	};
};

/**
 * Sorted onsets of a `VTIMEZONE`, expanded once and cached per timezone object (#279).
 * Open-ended RRULEs are expanded to a horizon past `date` and re-expanded once a later date is requested.
 */
const getTransitions = (timezone: IcsTimezone, date: Date): Transitions => {
	const cached = transitionCache.get(timezone);

	if (
		cached &&
		date.getTime() <= cached.horizon &&
		sameProps(cached.props, timezone.props)
	)
		return cached;

	const transitions = computeTransitions(timezone, date);
	transitionCache.set(timezone, transitions);

	return transitions;
};

/** The `STANDARD`/`DAYLIGHT` prop in effect at `date`: the last one with an onset at or before it. */
export const getTimezonePropAt = (
	timezone: IcsTimezone,
	date: Date,
): IcsTimezoneProp | undefined => {
	const { starts, transitionProps } = getTransitions(timezone, date);
	const time = date.getTime();

	// Binary search for the last index with start <= time.
	let low = 0;
	let high = starts.length - 1;
	let found = -1;

	while (low <= high) {
		const mid = (low + high) >>> 1;

		if (starts[mid] <= time) {
			found = mid;
			low = mid + 1;
		} else high = mid - 1;
	}

	return found === -1 ? undefined : transitionProps[found];
};
