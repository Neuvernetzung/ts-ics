import { addDays } from "date-fns/addDays";
import { getDay } from "date-fns/getDay";
import { getDaysInMonth } from "date-fns/getDaysInMonth";
import { getDaysInYear } from "date-fns/getDaysInYear";
import { setDate } from "date-fns/setDate";
import { setDay } from "date-fns/setDay";
import { setDayOfYear } from "date-fns/setDayOfYear";

import { type IcsRecurrenceRule, type WeekDayNumber, weekDays } from "@/types";

import { resolveOrdinal } from "./ordinal";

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

	if (rule.frequency === "YEARLY") {
		if (rule.byWeekNo || rule.byYearday || rule.byMonthday) {
			return dateGroups.map((dates) =>
				dates.filter((date) =>
					dayIndeces.find(({ day }) => day === getDay(date)),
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
			return dateGroups.map((dates) =>
				dates.filter((date) =>
					dayIndeces.find(({ day }) => day === getDay(date)),
				),
			);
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
				dayIndeces.map(({ day }) => setDay(date, day, { weekStartsOn })),
			),
		);
	}

	return dateGroups.map((dates) =>
		dates.filter((date) => dayIndeces.find(({ day }) => day === getDay(date))),
	);
};

// Liefert alle passenden Wochentage in den `length` Tagen ab `firstDay` bzw. bei gesetzter occurrence nur den n-ten (negativ: vom Ende her).
const expandByOccurrence = (
	firstDay: Date,
	length: number,
	day: number,
	occurrence?: number,
): Date[] => {
	const offset = (day - getDay(firstDay) + 7) % 7;
	const count = Math.ceil((length - offset) / 7);

	if (!occurrence)
		return Array.from({ length: count }, (_, i) =>
			addDays(firstDay, offset + i * 7),
		);

	const nth = resolveOrdinal(occurrence, count);

	return nth ? [addDays(firstDay, offset + (nth - 1) * 7)] : [];
};

const expandInMonth = (date: Date, day: number, occurrence?: number) =>
	expandByOccurrence(setDate(date, 1), getDaysInMonth(date), day, occurrence);

const expandInYear = (date: Date, day: number, occurrence?: number) =>
	expandByOccurrence(
		setDayOfYear(date, 1),
		getDaysInYear(date),
		day,
		occurrence,
	);
