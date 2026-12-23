import type { IcsAlarm } from "@/types";
import { invertKeys, keysFromObject } from "./utils";

// Every variant of `IcsAlarm` declares every key, so `keyof` of the union lists them all.
export type IcsAlarmObjectKey = Exclude<
  keyof IcsAlarm,
  "nonStandard" | "iana" | "unknownComponents"
>;
export type IcsAlarmObjectKeys = IcsAlarmObjectKey[];

export const VALARM_TO_KEYS = {
  action: "ACTION",
  description: "DESCRIPTION",
  duration: "DURATION",
  repeat: "REPEAT",
  summary: "SUMMARY",
  trigger: "TRIGGER",
  attachments: "ATTACH",
  attendees: "ATTENDEE",
} as const satisfies Record<IcsAlarmObjectKey, string>;

export const VALARM_TO_OBJECT_KEYS = invertKeys(VALARM_TO_KEYS);

export type IcsAlarmKey = keyof typeof VALARM_TO_OBJECT_KEYS;
export type IcsAlarmKeys = IcsAlarmKey[];

export const VALARM_KEYS = keysFromObject(VALARM_TO_OBJECT_KEYS);

export const VALARM_OBJECT_KEYS = keysFromObject(VALARM_TO_KEYS);
