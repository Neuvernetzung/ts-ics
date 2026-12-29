import { addMilliseconds } from "date-fns/addMilliseconds";
import { subMilliseconds } from "date-fns/subMilliseconds";

import type { IcsTimezoneProp } from "@/types";

import { expandOnWallClock } from "../recurrence/expand";
import { timeZoneOffsetToMilliseconds } from "./offsetToMilliseconds";

/**
 * Expands every `STANDARD`/`DAYLIGHT` prop into one prop per onset up to `date`: DTSTART, the
 * RRULE occurrences and every RDATE (RFC 5545 §3.6.5, §3.8.5.2). An onset given twice is kept once.
 * The RRULE is expanded on the local time in `TZOFFSETFROM`, so it does not depend on the timezone of
 * the process (#346).
 */
export const extendTimezoneProps = (
	date: Date,
	timezoneProps: IcsTimezoneProp[],
): IcsTimezoneProp[] =>
	timezoneProps.flatMap((timezoneProp) => {
		const offsetFrom =
			timeZoneOffsetToMilliseconds(timezoneProp.offsetFrom.value) || 0;

		const starts = timezoneProp.recurrenceRule
			? expandOnWallClock(
					timezoneProp.recurrenceRule,
					{ start: timezoneProp.start.value, end: date },
					{
						toLocal: (utc) => addMilliseconds(utc, offsetFrom),
						toUtc: (local) => subMilliseconds(local, offsetFrom),
					},
				)
			: [timezoneProp.start.value];

		if (!timezoneProp.recurrenceRule && !timezoneProp.recurrenceDates)
			return timezoneProp;

		const times = new Set(starts.map((start) => start.getTime()));

		for (const recurrenceDate of timezoneProp.recurrenceDates ?? []) {
			const time = recurrenceDate.value.getTime();

			if (times.has(time)) continue;

			times.add(time);
			starts.push(recurrenceDate.value);
		}

		return starts.map((start) => ({
			...timezoneProp,
			start: { ...timezoneProp.start, value: start },
		}));
	});
