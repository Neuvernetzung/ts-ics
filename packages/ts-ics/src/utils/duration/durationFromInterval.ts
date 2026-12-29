import { UTCDateMini } from "@date-fns/utc";
import { differenceInDays } from "date-fns/differenceInDays";
import { differenceInHours } from "date-fns/differenceInHours";
import { differenceInMinutes } from "date-fns/differenceInMinutes";
import { differenceInSeconds } from "date-fns/differenceInSeconds";
import { differenceInWeeks } from "date-fns/differenceInWeeks";

import type { IcsDuration } from "../../types";

export const getDurationFromInterval = (
  start: Date,
  end: Date
): IcsDuration => {
  // A day is 24 hours, also across a DST change in the timezone of the process (#346).
  const utcStart = new UTCDateMini(start.getTime());
  const utcEnd = new UTCDateMini(end.getTime());

  const weeks = Math.abs(differenceInWeeks(utcEnd, utcStart));
  const rawDays = Math.abs(differenceInDays(utcEnd, utcStart));
  const days = rawDays - weeks * 7;
  const rawHours = Math.abs(differenceInHours(utcEnd, utcStart));
  const hours = rawHours - rawDays * 24;
  const rawMinutes = Math.abs(differenceInMinutes(utcEnd, utcStart));
  const minutes = rawMinutes - rawHours * 60;
  const rawSeconds = Math.abs(differenceInSeconds(utcEnd, utcStart));
  const seconds = rawSeconds - rawMinutes * 60;

  return {
    before: start > end,
    weeks,
    days,
    hours,
    minutes,
    seconds,
  };
};
