import type { ConvertAttendee } from "@/types/values/attendee";
import type { CalAddressUri } from "@/types/values/calAddress";

import { getLineOptionValue, getLineOptionValues } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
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
  const rsvp = getLineOptionValue(line.options, "RSVP")?.toUpperCase();

  // ROLE, PARTSTAT and CUTYPE values are case-insensitive (RFC 5545 §3.2), so they are upper-cased.
  const role = getLineOptionValue(line.options, "ROLE")?.toUpperCase();
  const partstat = getLineOptionValue(line.options, "PARTSTAT")?.toUpperCase();
  const cutype = getLineOptionValue(line.options, "CUTYPE")?.toUpperCase();

  // CAL-ADDRESSes (RFC 5545 §3.3.3) are kept as complete URIs, including their scheme;
  // a value without a scheme is not changed, schemas can reject it.
  return standardValidate(schema, {
    uri: line.value as CalAddressUri,
    // DELEGATED-FROM, DELEGATED-TO and MEMBER hold one or more CAL-ADDRESSes (RFC 5545 3.2.4, 3.2.5, 3.2.11).
    delegatedFrom: getLineOptionValues(line.options, "DELEGATED-FROM") as
      | CalAddressUri[]
      | undefined,
    delegatedTo: getLineOptionValues(line.options, "DELEGATED-TO") as
      | CalAddressUri[]
      | undefined,
    dir: getLineOptionValue(line.options, "DIR"),
    member: getLineOptionValues(line.options, "MEMBER") as
      | CalAddressUri[]
      | undefined,
    name: getLineOptionValue(line.options, "CN"),
    partstat,
    role,
    sentBy: getLineOptionValue(line.options, "SENT-BY") as
      | CalAddressUri
      | undefined,
    rsvp: rsvp === "TRUE" ? true : rsvp === "FALSE" ? false : undefined,
    cutype,
    language: getLineOptionValue(line.options, "LANGUAGE"),
    ...getIcsOtherParameters(line.options, ATTENDEE_PARAMETERS),
  });
};
