import { type IcsRecurrenceRule, type WeekDayNumber, weekDays } from "@/types";

import {
	getUtcDaysInMonth,
	getUtcDaysInYear,
	setUtcDay,
	utcDateWithTimeOf,
} from "../utc";

export const iterateByDay = (
	rule: IcsRecurrenceRule,
	dateGroups: Date[][],
	byDay: NonNullable<IcsRecurrenceRule["byDay"]>,
	weekStartsOn: WeekDayNumber,
): Date[][] => {
	const dayIndeces = byDay.map(({ day, occurrence }) => ({
		occurrence,
		day: weekDays.indexOf(day),
	}));

	const isByDay = (date: Date) =>
		dayIndeces.some(({ day }) => day === date.getUTCDay());

	if (rule.frequency === "YEARLY") {
		if (rule.byYearday || rule.byMonthday) {
			return dateGroups.map((dates) => dates.filter(isByDay));
		}

		if (rule.byWeekNo) {
			return dateGroups.map((dates) =>
				dates.flatMap((date) =>
					dayIndeces.map(({ day }) => setUtcDay(date, day, weekStartsOn)),
				),
			);
		}

		if (rule.byMonth) {
			return dateGroups.map((dates) =>
				dates.flatMap((date) =>
					dayIndeces.flatMap(({ day, occurrence }) =>
						expandInMonth(date, day, occurrence),
					),
				),
			);
		}

		return dateGroups.map((dates) =>
			dates.flatMap((date) =>
				dayIndeces.flatMap(({ day, occurrence }) =>
					expandInYear(date, day, occurrence),
				),
			),
		);
	}

	if (rule.frequency === "MONTHLY") {
		if (rule.byMonthday) {
			return dateGroups.map((dates) => dates.filter(isByDay));
		}

		return dateGroups.map((dates) =>
			dates.flatMap((date) =>
				dayIndeces.flatMap(({ day, occurrence }) =>
					expandInMonth(date, day, occurrence),
				),
			),
		);
	}

	if (rule.frequency === "WEEKLY") {
		return dateGroups.map((dates) =>
			dates.flatMap((date) =>
				dayIndeces.map(({ day }) => setUtcDay(date, day, weekStartsOn)),
			),
		);
	}

	return dateGroups.map((dates) => dates.filter(isByDay));
};

/**
 * The days of a period (1 to `length`) on the weekday `day`, or with `occurrence` only the n-th of them
 * (negative: from the end). `firstDay` is the weekday of day 1. Computed directly instead of walking
 * every day of the period.
 */
const daysOfWeekday = (
	length: number,
	firstDay: number,
	day: number,
	occurrence?: number,
): number[] => {
	const first = 1 + ((day - firstDay + 7) % 7);

	if (!occurrence) {
		const days: number[] = [];
		for (let d = first; d <= length; d += 7) days.push(d);
		return days;
	}

	if (occurrence > 0) {
		const nth = first + (occurrence - 1) * 7;
		return nth <= length ? [nth] : [];
	}

	const last = first + Math.floor((length - first) / 7) * 7;
	const nth = last + (occurrence + 1) * 7;

	return nth >= 1 ? [nth] : [];
};

// The time of day is taken from `date`.
const expandInMonth = (date: Date, day: number, occurrence?: number) => {
	const year = date.getUTCFullYear();
	const month = date.getUTCMonth();
	const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay();

	return daysOfWeekday(
		getUtcDaysInMonth(year, month),
		firstDay,
		day,
		occurrence,
	).map((d) => utcDateWithTimeOf(year, month, d, date));
};

const expandInYear = (date: Date, day: number, occurrence?: number) => {
	const year = date.getUTCFullYear();
	const firstDay = new Date(Date.UTC(year, 0, 1)).getUTCDay();

	return daysOfWeekday(getUtcDaysInYear(year), firstDay, day, occurrence).map(
		(d) => utcDateWithTimeOf(year, 0, d, date),
	);
};
