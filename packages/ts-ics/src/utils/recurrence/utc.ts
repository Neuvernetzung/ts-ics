import type { WeekDayNumber } from "@/types";

// Date arithmetic on the UTC fields of a `Date`. The recurrence utilities treat a `Date` as a wall
// clock in its UTC fields, like `getUtcDateFromLocal` and `getLocalDateFromUtc`, so the results do
// not depend on the timezone of the process (#346).

const DAY_MILLISECONDS = 24 * 60 * 60 * 1000;
const WEEK_MILLISECONDS = 7 * DAY_MILLISECONDS;

/** A date with the same time of day as `time` on the given UTC day. The day may overflow, e.g. day 32 of January. */
export const utcDateWithTimeOf = (
	year: number,
	month: number,
	day: number,
	time: Date,
): Date =>
	new Date(
		Date.UTC(
			year,
			month,
			day,
			time.getUTCHours(),
			time.getUTCMinutes(),
			time.getUTCSeconds(),
			time.getUTCMilliseconds(),
		),
	);

export const getUtcDaysInMonth = (year: number, month: number): number =>
	new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

export const isUtcLeapYear = (year: number): boolean =>
	(year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

export const getUtcDaysInYear = (year: number): number =>
	isUtcLeapYear(year) ? 366 : 365;

/** 1-based day of the year. */
export const getUtcDayOfYear = (date: Date): number =>
	Math.floor(
		(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) -
			Date.UTC(date.getUTCFullYear(), 0, 1)) /
			DAY_MILLISECONDS,
	) + 1;

export const addUtcDays = (date: Date, amount: number): Date => {
	const result = new Date(date.getTime());
	result.setUTCDate(result.getUTCDate() + amount);
	return result;
};

/** Adds months and clamps the day to the end of the target month, like `addMonths` of date-fns. */
export const addUtcMonths = (date: Date, amount: number): Date => {
	const month = date.getUTCMonth() + amount;
	const year = date.getUTCFullYear() + Math.floor(month / 12);
	const targetMonth = ((month % 12) + 12) % 12;
	const day = Math.min(date.getUTCDate(), getUtcDaysInMonth(year, targetMonth));

	return utcDateWithTimeOf(year, targetMonth, day, date);
};

/** Sets the month and clamps the day to the end of it, like `setMonth` of date-fns. */
export const setUtcMonth = (date: Date, month: number): Date =>
	addUtcMonths(date, month - date.getUTCMonth());

export const setUtcDate = (date: Date, day: number): Date =>
	utcDateWithTimeOf(date.getUTCFullYear(), date.getUTCMonth(), day, date);

export const setUtcDayOfYear = (date: Date, dayOfYear: number): Date =>
	utcDateWithTimeOf(date.getUTCFullYear(), 0, dayOfYear, date);

export const setUtcHours = (date: Date, hours: number): Date => {
	const result = new Date(date.getTime());
	result.setUTCHours(hours);
	return result;
};

export const setUtcMinutes = (date: Date, minutes: number): Date => {
	const result = new Date(date.getTime());
	result.setUTCMinutes(minutes);
	return result;
};

export const setUtcSeconds = (date: Date, seconds: number): Date => {
	const result = new Date(date.getTime());
	result.setUTCSeconds(seconds);
	return result;
};

/** Moves `date` to the weekday `day` (0 = Sunday) of its week, like `setDay` of date-fns. */
export const setUtcDay = (
	date: Date,
	day: number,
	weekStartsOn: WeekDayNumber,
): Date => {
	const delta = 7 - weekStartsOn;
	const diff =
		((day + delta) % 7) - ((date.getUTCDay() + delta) % 7);

	return addUtcDays(date, diff);
};

const startOfUtcWeek = (date: Date, weekStartsOn: WeekDayNumber): Date => {
	const diff = (date.getUTCDay() - weekStartsOn + 7) % 7;
	return new Date(
		Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - diff),
	);
};

// Week numbering of `getWeek`/`setWeek` of date-fns with `firstWeekContainsDate: 1`, on the UTC fields.
const startOfUtcWeekYear = (date: Date, weekStartsOn: WeekDayNumber): Date => {
	const year = date.getUTCFullYear();
	const startOfNextYear = startOfUtcWeek(
		new Date(Date.UTC(year + 1, 0, 1)),
		weekStartsOn,
	);

	if (date.getTime() >= startOfNextYear.getTime()) return startOfNextYear;

	return startOfUtcWeek(new Date(Date.UTC(year, 0, 1)), weekStartsOn);
};

export const getUtcWeek = (date: Date, weekStartsOn: WeekDayNumber): number =>
	Math.round(
		(startOfUtcWeek(date, weekStartsOn).getTime() -
			startOfUtcWeekYear(date, weekStartsOn).getTime()) /
			WEEK_MILLISECONDS,
	) + 1;

export const setUtcWeek = (
	date: Date,
	week: number,
	weekStartsOn: WeekDayNumber,
): Date => addUtcDays(date, (week - getUtcWeek(date, weekStartsOn)) * 7);
