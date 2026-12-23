import type { IcsComponent } from "@/constants";
import type {
  GenerateNonStandardValues,
  IcsTimezone,
  UnknownTimezoneBehavior,
  NonStandardValuesGeneric,
  IcsUnknownComponentValues,
  IcsProperty,
} from "@/types";
import { getKeys } from "../utils/getKeys";
import {
  generateIcsLine,
  getIcsEndLine,
  getIcsStartLine,
} from "../utils/addLine";
import { generateNonStandardValues } from "../nonStandard";
import { generateIcsUnknownComponentValues } from "../utils/unknown";
import { generateIcsProperty } from "../values/property";
import {
  type LegacyArrayKeys,
  migrateLegacyArrayValues,
} from "../utils/legacyArrayValues";

const isIcsProperty = (value: unknown): value is IcsProperty<unknown> =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  !(value instanceof Date) &&
  "value" in value;

type PickArrays<T> = {
  [K in keyof T as Exclude<T[K], undefined> extends unknown[]
    ? K
    : never]: T[K];
};

type ArrayElement<T> = T extends (infer U)[] ? U : never;

export type GenerateIcsComponentProps<
  TData extends object & { nonStandard?: object },
  TNonStandard extends NonStandardValuesGeneric,
  TArrayData extends PickArrays<TData> = PickArrays<TData>,
  TChildComponentData extends PickArrays<TData> = PickArrays<TData>
> = {
  icsComponent: IcsComponent;
  icsKeyMap: Partial<Omit<Record<keyof TData, string>, "nonStandard">>;
  /**
   * Fields that held one value before they became an array, e.g. `{ comment: "comments" }`.
   * Their value is generated as the first entry of the array (#200).
   */
  legacyArrayKeys?: LegacyArrayKeys<TData>;
  /**
   * @deprecated Has no effect. Every line is folded as it is generated
   * (RFC 5545 3.1), so there is no document-wide formatting pass to skip.
   */
  skipFormatLines?: boolean;
  nonStandard?: GenerateNonStandardValues<TNonStandard>;
  timezones?: IcsTimezone[];
  onUnknownTimezone?: UnknownTimezoneBehavior;
  generateValues: {
    [K in keyof TData]?: (props: {
      icsKey: string;
      value: NonNullable<TData[K]>;
      key: K;
    }) => string | undefined;
  };
  generateArrayValues?: {
    [K in keyof TArrayData]?: (props: {
      icsKey: string;
      value: ArrayElement<TArrayData[K]>;
    }) => string | undefined;
  };
  childComponents?: {
    [K in keyof TChildComponentData]: (
      childData: ArrayElement<TChildComponentData[K]> & { nonStandard?: object }
    ) => string;
  };

  omitGenerateKeys?: (keyof TData)[];
};

export const _generateIcsComponent = <
  TData extends object & { nonStandard?: object } & IcsUnknownComponentValues,
  TNonStandard extends NonStandardValuesGeneric,
  TArrayData extends PickArrays<TData> = PickArrays<TData>,
  TChildComponentData extends PickArrays<TData> = PickArrays<TData>
>(
  input: TData,
  options: GenerateIcsComponentProps<
    TData,
    TNonStandard,
    TArrayData,
    TChildComponentData
  >
) => {
  const data = options.legacyArrayKeys
    ? migrateLegacyArrayValues(input, options.legacyArrayKeys)
    : input;

  const dataKeys = getKeys(data);

  const childComponents = options.childComponents;
  const childComponentKeys = childComponents ? getKeys(childComponents) : [];

  const generateArrayValues = options.generateArrayValues;
  const arrayValueKeys = generateArrayValues
    ? getKeys(generateArrayValues)
    : [];

  const omitGenerateKeys = options.omitGenerateKeys ?? [];

  let icsString = "";

  icsString += getIcsStartLine(options.icsComponent);

  dataKeys.forEach((key) => {
    if (
      childComponentKeys.includes(key as keyof TChildComponentData) ||
      arrayValueKeys.includes(key as keyof TArrayData)
    )
      return;

    if (key === "nonStandard" || key === "iana" || key === "unknownComponents")
      return;

    if (omitGenerateKeys.includes(key)) return;

    const icsKey = options.icsKeyMap[key as keyof Omit<TData, "nonStandard">];

    if (!icsKey) return;

    const value = data[key];

    if (value === undefined || value === null) return;

    const generateValueFunction = options.generateValues[key];

    if (generateValueFunction) {
      icsString += generateValueFunction({ icsKey, value, key });
      return;
    }

    // Fallback: a property object ({ value, ...other parameters }) or a plain value.
    if (isIcsProperty(value)) {
      icsString += generateIcsProperty(icsKey, value, String(value.value));
      return;
    }

    icsString += generateIcsLine(icsKey, String(value));
  });

  if (childComponents && childComponentKeys && childComponentKeys.length > 0) {
    childComponentKeys.forEach((childComponentKey) => {
      const childrenData = data[childComponentKey as keyof TData];

      if (
        !childrenData ||
        !Array.isArray(childrenData) ||
        childrenData.length === 0
      )
        return;

      childrenData.forEach((childData) => {
        const childComponentGenerateFunction =
          childComponents[childComponentKey];

        if (!childComponentGenerateFunction) return;

        icsString += childComponentGenerateFunction(childData);
      });
    });
  }

  if (generateArrayValues && arrayValueKeys && arrayValueKeys.length > 0) {
    arrayValueKeys.forEach((arrayValueKey) => {
      const generateArrayValue = generateArrayValues[arrayValueKey];

      if (!generateArrayValue) return;

      const icsKey =
        options.icsKeyMap[
          arrayValueKey as unknown as keyof Omit<TData, "nonStandard">
        ];

      if (!icsKey) return;

      const arrayData = data[arrayValueKey as keyof TData];

      if (!arrayData || !Array.isArray(arrayData) || arrayData.length === 0)
        return;

      arrayData.forEach((value) => {
        icsString += generateArrayValue({ icsKey, value });
      });
    });
  }

  if (data.nonStandard) {
    icsString += generateNonStandardValues(
      data.nonStandard,
      options?.nonStandard
    );
  }

  icsString += generateIcsUnknownComponentValues(data);

  icsString += getIcsEndLine(options.icsComponent);

  return icsString;
};
