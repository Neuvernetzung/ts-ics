import { VTIMEZONE_TO_KEYS } from "@/constants/keys/timezone";
import type { IcsTimezone } from "@/types/components/timezone";

import { generateIcsTimeStamp } from "../values/timeStamp";
import { generateIcsTimezoneProp } from "./timezoneProp";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import {
  _generateIcsComponent,
  type GenerateIcsComponentProps,
} from "./_component";
import { VTIMEZONE_OBJECT_KEY } from "@/constants";

export const generateIcsTimezone = <T extends NonStandardValuesGeneric>(
  timezone: IcsTimezone,
  options?: Pick<
    GenerateIcsComponentProps<IcsTimezone, T>,
    "nonStandard"
  >
) =>
  _generateIcsComponent(timezone, {
    icsComponent: VTIMEZONE_OBJECT_KEY,
    icsKeyMap: VTIMEZONE_TO_KEYS,
    generateValues: {
      lastModified: ({ icsKey, value }) =>
        generateIcsTimeStamp(icsKey, value, undefined, { forceUtc: true }),
    },
    childComponents: {
      props: (timezoneProp) =>
        generateIcsTimezoneProp(timezoneProp, {
          nonStandard: options?.nonStandard,
        }),
    },
    nonStandard: options?.nonStandard,
  });
