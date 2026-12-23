import {
  alarmActionTypes,
  type IcsAlarm,
  type IcsAlarmActionType,
  type IcsAudioAlarm,
  type IcsCustomAlarm,
  type IcsDisplayAlarm,
  type IcsEmailAlarm,
} from "@/types";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";

type IcsAlarmByAction<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = {
  AUDIO: IcsAudioAlarm<TNonStandardValues>;
  DISPLAY: IcsDisplayAlarm<TNonStandardValues>;
  EMAIL: IcsEmailAlarm<TNonStandardValues>;
  CUSTOM: IcsCustomAlarm<TNonStandardValues>;
};

/**
 * Narrows an alarm by its ACTION. `"CUSTOM"` matches every ACTION other than AUDIO, DISPLAY and EMAIL.
 *
 * TypeScript does not narrow `IcsAlarm` by `alarm.action.value` itself, as the discriminant is nested.
 */
export const isIcsAlarmAction = <
  TAction extends IcsAlarmActionType | "CUSTOM",
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
>(
  alarm: IcsAlarm<TNonStandardValues>,
  action: TAction
): alarm is IcsAlarmByAction<TNonStandardValues>[TAction] => {
  if (action !== "CUSTOM") return alarm.action.value === action;

  return !(alarmActionTypes as readonly string[]).includes(alarm.action.value);
};
