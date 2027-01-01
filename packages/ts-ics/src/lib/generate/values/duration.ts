import type { IcsDuration } from "@/types";

// RFC 5545 §3.3.6: weeks stand alone, and hours are followed by minutes before seconds.
const toDurationGrammar = (duration: IcsDuration): IcsDuration => {
  const { before, weeks, days, hours, minutes, seconds } = duration;

  if (weeks !== undefined && !days && !hours && !minutes && !seconds)
    return { before, weeks };

  return {
    before,
    days: weeks === undefined ? days : weeks * 7 + (days ?? 0),
    hours,
    minutes: hours !== undefined && seconds !== undefined ? minutes ?? 0 : minutes,
    seconds,
  };
};

export const generateIcsDuration = (value: IcsDuration) => {
  if (Object.values(value).filter((v) => typeof v === "number").length === 0)
    return;

  const duration = toDurationGrammar(value);

  let icsString = "";

  if (duration.before) {
    icsString += "-";
  }

  icsString += "P";

  if (duration.weeks !== undefined) {
    icsString += `${duration.weeks}W`;
  }

  if (duration.days !== undefined) {
    icsString += `${duration.days}D`;
  }

  if (
    duration.hours !== undefined ||
    duration.minutes !== undefined ||
    duration.seconds !== undefined
  ) {
    icsString += "T";

    if (duration.hours !== undefined) {
      icsString += `${duration.hours}H`;
    }

    if (duration.minutes !== undefined) {
      icsString += `${duration.minutes}M`;
    }

    if (duration.seconds !== undefined) {
      icsString += `${duration.seconds}S`;
    }
  }

  return icsString;
};
