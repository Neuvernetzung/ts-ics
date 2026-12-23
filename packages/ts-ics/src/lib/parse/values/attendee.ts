import type {
  ConvertAttendee,
  IcsAttendeePartStatusType,
} from "@/types/values/attendee";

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
  "MEMBER",
  "PARTSTAT",
  "ROLE",
  "RSVP",
  "SENT-BY",
] as const;

export const convertIcsAttendee: ConvertAttendee = (schema, line) => {
  const sentBy = getLineOptionValue(line.options, "SENT-BY");
  const rsvp = getLineOptionValue(line.options, "RSVP")?.toUpperCase();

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
    partstat: getLineOptionValue(line.options, "PARTSTAT") as
      | IcsAttendeePartStatusType
      | undefined,
    role: getLineOptionValue(line.options, "ROLE"),
    sentBy: sentBy ? replaceMailTo(sentBy) : undefined,
    rsvp: rsvp === "TRUE" ? true : rsvp === "FALSE" ? false : undefined,
    cutype: getLineOptionValue(line.options, "CUTYPE"),
    ...getIcsOtherParameters(line.options, ATTENDEE_PARAMETERS),
  });
};
