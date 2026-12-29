import { compareDesc } from "date-fns/compareDesc";

import { generateIcsTimeStamp, convertIcsTimeStamp } from "@/lib";
import { getLine } from "@/lib/parse/utils/line";
import type { IcsDateObject } from "@/types";

import { fictiveTimezone } from "./fixtures/timezones";
import { CRLF_BREAK } from "@/constants";

it("Test Ics Timestamp Generate - UTC", async () => {
  const date = new Date("2025-04-10T08:30:00Z");

  const dateObject: IcsDateObject = { date, type: "DATE-TIME" };

  const dateTimeString = generateIcsTimeStamp("DTSTART", dateObject);

  const { line } = getLine(dateTimeString);

  const parsed = convertIcsTimeStamp(undefined, line);

  expect(parsed.date).toEqual(dateObject.date);
});

it("Test Ics Timestamp Generate - IcsTimezone", async () => {
  const offset = fictiveTimezone.props.sort((a, b) =>
    compareDesc(a.start.value, b.start.value)
  )[0]?.offsetTo.value;

  const dateObject: IcsDateObject = {
    date: new Date(`2025-04-10T08:30:00${offset}`),
    type: "DATE-TIME",
    timezone: fictiveTimezone.id.value,
  };

  const dateTimeString = generateIcsTimeStamp(
    "DTSTART",
    dateObject,
    undefined,
    { timezones: [fictiveTimezone] }
  );

  const { line } = getLine(dateTimeString);

  const parsed = convertIcsTimeStamp(undefined, line, {
    timezones: [fictiveTimezone],
  });

  expect(parsed).toEqual(dateObject);
});

it("Test Ics Timestamp Generate - IANA Timezone", async () => {
  const dateObject: IcsDateObject = {
    date: new Date("2025-04-10T08:30:00-0400"),
    type: "DATE-TIME",
    timezone: "America/New_York",
  };

  const dateTimeString = generateIcsTimeStamp("DTSTART", dateObject);

  const { line } = getLine(dateTimeString);

  const parsed = convertIcsTimeStamp(undefined, line);

  expect(parsed).toEqual(dateObject);
});

it("Test Ics Timestamp Generate - Z is stripped correctly when local date is provided - gh#165", async () => {
  const dateObject: IcsDateObject = {
    date: new Date("2025-04-14T08:30+0200"),
    type: "DATE-TIME",
    timezone: "Europe/Berlin",
  };

  const dateTimeString = generateIcsTimeStamp("DTSTART", dateObject);

  expect(dateTimeString.replace(CRLF_BREAK, "")).toEqual(
    "DTSTART;VALUE=DATE-TIME;TZID=Europe/Berlin:20250414T083000"
  );
});

it("Test Ics Timestamp Generate - no TZID on DATE values - gh#274", async () => {
  const dateObject: IcsDateObject = {
    date: new Date("2025-01-01T00:00:00Z"),
    type: "DATE",
    timezone: "Europe/Berlin",
  };

  const dateTimeString = generateIcsTimeStamp("DTSTART", dateObject);

  expect(dateTimeString.replace(CRLF_BREAK, "")).toEqual(
    "DTSTART;VALUE=DATE:20250101"
  );
});
