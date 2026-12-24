import { millisecondsToHours, millisecondsToMinutes } from "date-fns";

import type { IcsDateObject, IcsTimezone } from "@/types";

import {
	getOffsetFromTimezoneId,
	isIanaTimezone,
} from "./getOffsetFromTimezoneId";
import { timeZoneOffsetToMilliseconds } from "./offsetToMilliseconds";
import { findTimezone, getTimezonePropAt } from "./transitions";

export const getTimezoneObjectOffset = (
	date: Date,
	tzid: string,
	timezones?: IcsTimezone[],
): { offset: string; milliseconds: number } | undefined => {
	const vTimezone = findTimezone(tzid, timezones);
	const prop = vTimezone && getTimezonePropAt(vTimezone, date);

	if (prop) {
		const icsOffset = prop.offsetTo.value;
		const offset = icsOffset.length > 5 ? icsOffset.substring(0, 5) : icsOffset;

		return { offset, milliseconds: timeZoneOffsetToMilliseconds(offset) };
	}

	const ianaTimezone = getOffsetFromTimezoneId(tzid, date);

	if (!Number.isNaN(ianaTimezone)) {
		const isNegative = ianaTimezone < 0;
		const hours = Math.abs(millisecondsToHours(ianaTimezone));
		const minutes = Math.abs(millisecondsToMinutes(ianaTimezone)) - hours * 60;

		const pHours =
			hours.toString().length === 1 ? `0${hours}` : hours.toString();
		const pMinutes =
			minutes.toString().length === 1 ? `0${minutes}` : minutes.toString();

		return {
			offset: `${isNegative ? "-" : "+"}${pHours}${pMinutes}`,
			milliseconds: ianaTimezone,
		};
	}
};

/**
 * Whether `getTimezoneObjectOffset` resolves `tzid` at `date`, without computing the offset (#279).
 */
export const isTimezoneResolvable = (
	date: Date,
	tzid: string,
	timezones?: IcsTimezone[],
): boolean => {
	const vTimezone = findTimezone(tzid, timezones);

	if (vTimezone && getTimezonePropAt(vTimezone, date)) return true;

	return isIanaTimezone(tzid);
};

const getOffsetMilliseconds = (
	date: Date,
	tzid: string,
	timezones?: IcsTimezone[],
) => getTimezoneObjectOffset(date, tzid, timezones)?.milliseconds;

const DAY_MILLISECONDS = 24 * 60 * 60 * 1000;

/**
 * The UTC instant of a wall clock in `tzid`. The wall clock is given as the UTC fields of `local`.
 * Returns `undefined` if `tzid` resolves to neither a `VTIMEZONE` nor an IANA timezone.
 *
 * RFC 5545 §3.3.5: a wall clock that occurs twice is its first occurrence, one that does not occur
 * (in a gap) is read with the UTC offset before the gap.
 */
export const getUtcDateFromLocal = (
	local: Date,
	tzid: string,
	timezones?: IcsTimezone[],
): Date | undefined => {
	const time = local.getTime();

	if (Number.isNaN(time)) return;

	// The offsets in use around the wall clock; a timezone changes its offset at most once in two days.
	const before = getOffsetMilliseconds(
		new Date(time - DAY_MILLISECONDS),
		tzid,
		timezones,
	);
	const after = getOffsetMilliseconds(
		new Date(time + DAY_MILLISECONDS),
		tzid,
		timezones,
	);

	const candidates = [before, after].filter(
		(offset): offset is number => offset !== undefined,
	);

	if (candidates.length === 0) {
		const offset = getOffsetMilliseconds(local, tzid, timezones);

		return offset === undefined ? undefined : new Date(time - offset);
	}

	// An offset is valid if it is in use at the instant it gives.
	const valid = candidates.filter(
		(offset) =>
			getOffsetMilliseconds(new Date(time - offset), tzid, timezones) ===
			offset,
	);

	// Gap: the offset before it.
	if (valid.length === 0) return new Date(time - candidates[0]);

	// Overlap: the first occurrence is the earlier instant, given by the larger offset.
	return new Date(time - Math.max(...valid));
};

/**
 * The wall clock of the UTC instant `date` in `tzid`, as the UTC fields of the returned `Date`.
 * Returns `undefined` if `tzid` resolves to neither a `VTIMEZONE` nor an IANA timezone.
 */
export const getLocalDateFromUtc = (
	date: Date,
	tzid: string,
	timezones?: IcsTimezone[],
): Date | undefined => {
	const offset = getOffsetMilliseconds(date, tzid, timezones);

	return offset === undefined ? undefined : new Date(date.getTime() + offset);
};

/**
 * The wall clock of a date object in its `timezone`, as the UTC fields of the returned `Date`, e.g. to
 * display it. A `floating` date object already holds the wall clock (#275), so `date` is returned.
 *
 * Returns `undefined` for a date object without a `timezone`, or whose `timezone` resolves to neither a
 * `VTIMEZONE` of `timezones` nor an IANA timezone.
 */
export const getLocalDate = (
	dateObject: Pick<IcsDateObject, "date" | "timezone" | "floating">,
	timezones?: IcsTimezone[],
): Date | undefined => {
	if (!dateObject.timezone) return;

	if (dateObject.floating) return dateObject.date;

	return getLocalDateFromUtc(dateObject.date, dateObject.timezone, timezones);
};

/**
 * Error for a `TZID` that matches neither a `VTIMEZONE` nor an IANA timezone,
 * thrown with `onUnknownTimezone: "throw"`. RFC 5545 §3.2.19
 */
export const createUnknownTimezoneError = (tzid: string) =>
	new Error(
		`Unknown timezone "${tzid}": no matching VTIMEZONE and not a valid IANA timezone (RFC 5545 §3.2.19).`,
	);
