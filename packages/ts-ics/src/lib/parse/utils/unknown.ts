import type {
  IcsComponentNode,
  IcsContentLine,
  IcsUnknownComponent,
  IcsUnknownProperty,
} from "@/types";

/** Keeps a content line with its exact name, raw value and parameters. */
export const convertIcsUnknownProperty = ({
  property,
  line,
}: IcsContentLine): IcsUnknownProperty => ({
  name: property,
  value: line.value,
  ...(line.options && { options: line.options }),
});

/** Keeps a component the library has no converter for, with all its properties and sub-components (RFC 5545 §3.6). */
export const convertIcsUnknownComponent = (
  component: IcsComponentNode
): IcsUnknownComponent => ({
  name: component.name,
  properties: component.properties.map(convertIcsUnknownProperty),
  components: component.components.map(convertIcsUnknownComponent),
});
