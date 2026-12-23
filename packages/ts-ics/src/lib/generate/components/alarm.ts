import { VALARM_TO_KEYS } from "@/constants/keys/alarm";
import type { IcsAlarm } from "@/types";

import { generateIcsAttachment } from "../values/attachment";
import { generateIcsAttendee } from "../values/attendee";
import { generateIcsDuration } from "../values/duration";
import { generateIcsProperty } from "../values/property";
import { generateIcsTrigger } from "../values/trigger";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import {
  _generateIcsComponent,
  type GenerateIcsComponentProps,
} from "./_component";
import { VALARM_OBJECT_KEY } from "@/constants";
import { generateIcsInteger } from "../values/integer";
import { generateIcsText } from "../values/text";

export const generateIcsAlarm = <T extends NonStandardValuesGeneric>(
  alarm: IcsAlarm,
  options?: Pick<
    GenerateIcsComponentProps<IcsAlarm, T>,
    "nonStandard" | "skipFormatLines"
  >
) =>
  _generateIcsComponent(alarm, {
    icsComponent: VALARM_OBJECT_KEY,
    icsKeyMap: VALARM_TO_KEYS,
    generateValues: {
      trigger: ({ value }) => generateIcsTrigger(value),
      duration: ({ icsKey, value }) =>
        generateIcsProperty(icsKey, value, generateIcsDuration(value)),
      repeat: ({ icsKey, value }) => generateIcsInteger(icsKey, value),
      description: ({ icsKey, value }) => generateIcsText(icsKey, value),
      summary: ({ icsKey, value }) => generateIcsText(icsKey, value),
    },
    generateArrayValues: {
      attendees: ({ value }) => generateIcsAttendee(value, "ATTENDEE"),
      attachments: ({ value }) => generateIcsAttachment(value),
    },
    nonStandard: options?.nonStandard,
    skipFormatLines: options?.skipFormatLines,
  });
