import type { ConvertAttendee } from "@/types/values/attendee";

import { getLineOptionValue, getLineOptionValues } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { replaceMailTo } from "../utils/replaceMailTo";
import { standardValidate } from "../utils/standardValidate";

// Parameters read into typed fields; all others are kept as other parameters (RFC 5545 §3.8.4.1).
const ATTENDEE_PARAMETERS = [
  "CN",
  "CUTYPE",
  "DELEGATED-FROM",
  "DELEGATED-TO",
  "DIR",
  "LANGUAGE",
  "MEMBER",
  "PARTSTAT",
  "ROLE",
  "RSVP",
  "SENT-BY",
] as const;

export const convertIcsAttendee: ConvertAttendee = (schema, line) => {
  const sentBy = getLineOptionValue(line.options, "SENT-BY");
  const rsvp = getLineOptionValue(line.options, "RSVP")?.toUpperCase();

  // ROLE, PARTSTAT and CUTYPE values are case-insensitive (RFC 5545 §3.2), so they are upper-cased.
  const role = getLineOptionValue(line.options, "ROLE")?.toUpperCase();
  const partstat = getLineOptionValue(line.options, "PARTSTAT")?.toUpperCase();
  const cutype = getLineOptionValue(line.options, "CUTYPE")?.toUpperCase();

  return standardValidate(schema, {
    email: replaceMailTo(line.value),
    // DELEGATED-FROM, DELEGATED-TO and MEMBER hold one or more CAL-ADDRESSes (RFC 5545 3.2.4, 3.2.5, 3.2.11).
    delegatedFrom: getLineOptionValues(line.options, "DELEGATED-FROM")?.map(
      replaceMailTo
    ),
    delegatedTo: getLineOptionValues(line.options, "DELEGATED-TO")?.map(
      replaceMailTo
    ),
    dir: getLineOptionValue(line.options, "DIR"),
    member: getLineOptionValues(line.options, "MEMBER")?.map(replaceMailTo),
    name: getLineOptionValue(line.options, "CN"),
    partstat,
    role,
    sentBy: sentBy ? replaceMailTo(sentBy) : undefined,
    rsvp: rsvp === "TRUE" ? true : rsvp === "FALSE" ? false : undefined,
    cutype,
    language: getLineOptionValue(line.options, "LANGUAGE"),
    ...getIcsOtherParameters(line.options, ATTENDEE_PARAMETERS),
  });
};
