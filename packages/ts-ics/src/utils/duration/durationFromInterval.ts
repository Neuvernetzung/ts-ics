import type { IcsDuration } from "../../types";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

/**
 * The exact duration between two instants. A day is 24 hours, so the result does not depend on the
 * timezone of the process (#346).
 */
export const getDurationFromInterval = (
  start: Date,
  end: Date
): IcsDuration => {
  let rest = Math.abs(end.getTime() - start.getTime());

  const weeks = Math.floor(rest / WEEK);
  rest -= weeks * WEEK;
  const days = Math.floor(rest / DAY);
  rest -= days * DAY;
  const hours = Math.floor(rest / HOUR);
  rest -= hours * HOUR;
  const minutes = Math.floor(rest / MINUTE);
  rest -= minutes * MINUTE;
  const seconds = Math.floor(rest / SECOND);

  return {
    before: start > end,
    weeks,
    days,
    hours,
    minutes,
    seconds,
  };
};
