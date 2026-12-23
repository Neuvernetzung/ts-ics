import { millisecondsToHours, millisecondsToMinutes } from "date-fns";

import type { DateObjectTzProps, IcsTimezone } from "@/types";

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
):
	| { offset: DateObjectTzProps["tzoffset"]; milliseconds: number }
	| undefined => {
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

/** Offset written to `local.tzoffset` of a floating time, whose wall clock is stored as UTC fields. */
export const FLOATING_TZOFFSET = "+0000";

/**
 * Error for a `TZID` that matches neither a `VTIMEZONE` nor an IANA timezone,
 * thrown with `onUnknownTimezone: "throw"`. RFC 5545 §3.2.19
 */
export const createUnknownTimezoneError = (tzid: string) =>
	new Error(
		`Unknown timezone "${tzid}": no matching VTIMEZONE and not a valid IANA timezone (RFC 5545 §3.2.19).`,
	);
