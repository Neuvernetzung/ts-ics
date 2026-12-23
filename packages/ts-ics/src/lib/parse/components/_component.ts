import type { IcsComponent } from "@/constants";
import type {
  IcsTimezone,
  IcsUnknownComponent,
  IcsUnknownComponentValues,
  IcsUnknownProperty,
  Line,
  UnknownTimezoneBehavior,
} from "@/types";
import type { IcsComponentInput, IcsComponentNode } from "@/types/parse";

import { createRecord } from "../utils/createRecord";
import {
  convertIcsUnknownComponent,
  convertIcsUnknownProperty,
} from "../utils/unknown";
import { resolveIcsComponent } from "../utils/componentTree";
import { standardValidate } from "../utils/standardValidate";
import { convertIcsProperty } from "../values/property";
import type {
  NonStandardValuesGeneric,
  ParseNonStandardValues,
} from "@/types/nonStandard/nonStandardValues";
import { convertNonStandardValues } from "../nonStandard/nonStandardValues";
import { valueIsNonStandard } from "@/utils/nonStandardValue";
import type { StandardSchemaV1 } from "@standard-schema/spec";

type ArrayElement<T> = T extends (infer U)[] ? U : never;

type ConvertIcsComponentProps<
  TData extends object & { nonStandard?: object },
  TNonStandard extends NonStandardValuesGeneric,
  TNestedIcsComponent extends IcsComponent
> = {
  /** Expected component name(s); used to pick the component when the input is a string. */
  icsComponent: IcsComponent | readonly IcsComponent[];
  objectKeyMap: Partial<Omit<Record<string, keyof TData>, "nonStandard">>;
  defaultValues?: Partial<TData>;
  // `& string` keeps this mapped type from being applied to each member of a union such as
  // `IcsEvent` (end or duration) on its own, which TypeScript 7 does for `keyof TData` alone.
  convertValues: {
    [K in keyof NoInfer<TData> & string]?: (props: {
      line: Line;
    }) => TData[K] | undefined;
  };
  convertArrayValues?: {
    [K in keyof NoInfer<TData>]?: (props: {
      line: Line;
    }) => ArrayElement<TData[K]> | ArrayElement<TData[K]>[] | undefined;
  };
  childComponents?: {
    [K in keyof Partial<NoInfer<TData>>]: {
      icsComponent:
        | NoInfer<TNestedIcsComponent>
        | NoInfer<TNestedIcsComponent>[];
      convert: (
        childComponent: IcsComponentNode,
        options: NoInfer<{
          data: Partial<TData>;
        }>
      ) => ArrayElement<TData[K]> & { nonStandard?: object };
    };
  };
  timezones?: IcsTimezone[];
  onUnknownTimezone?: UnknownTimezoneBehavior;
  nonStandard?: ParseNonStandardValues<TNonStandard>;
};

export const _convertIcsComponent = <
  TData extends object & { nonStandard?: object },
  TNonStandard extends NonStandardValuesGeneric,
  TNestedIcsComponent extends IcsComponent
>(
  schema: StandardSchemaV1<TData> | undefined,
  input: IcsComponentInput,
  options: ConvertIcsComponentProps<TData, TNonStandard, TNestedIcsComponent>
): TData => {
  const component = resolveIcsComponent(input, options.icsComponent);

  const data: Partial<TData> = options.defaultValues || {};

  const nonStandardProperties: IcsUnknownProperty[] = [];
  let ianaProperties: Record<string, Line[]> | undefined;

  for (const contentLine of component.properties) {
    const { property, line } = contentLine;

    const objectKey = Object.hasOwn(options.objectKeyMap, property)
      ? options.objectKeyMap[property]
      : undefined;

    // X- properties without a typed field are kept generically or converted by a `nonStandard` option (RFC 5545 §3.8.8.2).
    if (!objectKey && valueIsNonStandard(property)) {
      nonStandardProperties.push(convertIcsUnknownProperty(contentLine));
      continue;
    }

    // IANA properties without a typed field are kept as they are (RFC 5545 §3.8.8.1).
    if (!objectKey) {
      ianaProperties ??= createRecord<Line[]>();
      ianaProperties[property] ??= [];
      ianaProperties[property].push(line);
      continue;
    }

    const convertArrayFunction = options.convertArrayValues?.[objectKey];

    if (convertArrayFunction) {
      const arrayValue = convertArrayFunction({ line });
      if (arrayValue === undefined || arrayValue === null) continue;

      if (
        data[objectKey] === undefined ||
        data[objectKey] === null ||
        !Array.isArray(data[objectKey])
      ) {
        data[objectKey] = [] as TData[keyof TData];
      }

      if (Array.isArray(arrayValue)) {
        // allow pushing multiple values at once
        (data[objectKey] as unknown[]).push(...arrayValue);
      } else {
        (data[objectKey] as unknown[]).push(arrayValue);
      }
      continue;
    }

    const convertValue =
      options.convertValues?.[objectKey as keyof TData & string];

    if (convertValue) {
      const value = convertValue({ line });
      if (value === undefined || value === null) continue;

      data[objectKey] = value as TData[keyof TData];
      continue;
    }

    // Fallback: the raw value with all its parameters (RFC 5545 §3.2).
    data[objectKey] = convertIcsProperty(line, line.value) as TData[keyof TData];
  }

  const childComponents = options.childComponents;

  const knownChildComponents = new Set<string>();

  if (childComponents) {
    for (const childComponent of Object.values(childComponents) as {
      icsComponent: string | string[];
    }[]) {
      if (!childComponent) continue;
      for (const name of [childComponent.icsComponent].flat())
        knownChildComponents.add(name);
    }
  }

  if (childComponents && component.components.length > 0) {
    // Keys are converted in declaration order, e.g. timezones before the events that use them.
    for (const childComponentKey of Object.keys(
      childComponents
    ) as (keyof typeof childComponents)[]) {
      const childComponentFunction = childComponents[childComponentKey];

      if (!childComponentFunction) continue;

      const icsComponents: readonly string[] = Array.isArray(
        childComponentFunction.icsComponent
      )
        ? childComponentFunction.icsComponent
        : [childComponentFunction.icsComponent];

      const childData: unknown[] = [];

      // Children in document order. Components without a converter stay in the tree only.
      for (const childComponent of component.components) {
        if (!icsComponents.includes(childComponent.name)) continue;

        const childValue = childComponentFunction.convert(childComponent, {
          data,
        });

        if (!childValue) continue;

        childData.push(childValue);
      }

      if (childData.length === 0) continue;
      data[childComponentKey] = childData as TData[keyof TData];
    }
  }

  // Components without a converter are kept generically (RFC 5545 §3.6: iana-comp, x-comp).
  let unknownComponents: IcsUnknownComponent[] | undefined;

  for (const childComponent of component.components) {
    if (knownChildComponents.has(childComponent.name)) continue;

    unknownComponents ??= [];
    unknownComponents.push(convertIcsUnknownComponent(childComponent));
  }

  const validatedData: TData & IcsUnknownComponentValues = standardValidate(
    schema,
    data as TData
  );

  if (ianaProperties) validatedData.iana = ianaProperties;
  if (unknownComponents) validatedData.unknownComponents = unknownComponents;

  return convertNonStandardValues(
    validatedData,
    nonStandardProperties,
    options?.nonStandard
  );
};
