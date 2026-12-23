import type { IcsAttendee } from "@/types/values/attendee";

import { generateIcsMail } from "../values/mail";
import { generateIcsLine } from "../utils/addLine";
import { getIcsOtherParameterOptions } from "../utils/otherParameters";
import { generateIcsOptions } from "../utils/generateOptions";

export const generateIcsAttendee = (attendee: IcsAttendee, key: string) => {
  const options = generateIcsOptions(
    [
      attendee.dir && { key: "DIR", value: attendee.dir, quoted: true },
      attendee.delegatedFrom?.length && {
        key: "DELEGATED-FROM",
        value: attendee.delegatedFrom.map((v) => generateIcsMail(v)),
        quoted: true,
      },
      attendee.delegatedTo?.length && {
        key: "DELEGATED-TO",
        value: attendee.delegatedTo.map((v) => generateIcsMail(v)),
        quoted: true,
      },
      attendee.member?.length && {
        key: "MEMBER",
        value: attendee.member.map((v) => generateIcsMail(v)),
        quoted: true,
      },
      attendee.role && { key: "ROLE", value: attendee.role },
      attendee.name && { key: "CN", value: attendee.name },
      attendee.language && { key: "LANGUAGE", value: attendee.language },
      attendee.partstat && { key: "PARTSTAT", value: attendee.partstat },
      attendee.sentBy && {
        key: "SENT-BY",
        value: generateIcsMail(attendee.sentBy),
        quoted: true,
      },
      attendee.rsvp !== undefined &&
        (attendee.rsvp === true || attendee.rsvp === false) && {
          key: "RSVP",
          value: attendee.rsvp === true ? "TRUE" : "FALSE",
        },
      attendee.cutype && { key: "CUTYPE", value: attendee.cutype },
      ...getIcsOtherParameterOptions(attendee),
    ].filter((v) => !!v)
  );

  return generateIcsLine(key, generateIcsMail(attendee.email), options);
};
