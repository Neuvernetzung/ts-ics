import { addDays } from "date-fns/addDays";

import type { IcsEvent } from "../types";
import { getEventEndFromDuration } from "./duration";

/**
 * The end of an event (RFC 5545 §3.6.1): DTEND, or DTSTART plus DURATION.
 * Without either, an event with a DATE start lasts one day,
 * and an event with a DATE-TIME start ends at its start.
 */
export const getEventEnd = (event: IcsEvent): Date => {
  if (event.end) return event.end.date;
  if (event.duration)
    return getEventEndFromDuration(event.start.date, event.duration);
  if (event.start.type === "DATE") return addDays(event.start.date, 1);
  return event.start.date;
};
