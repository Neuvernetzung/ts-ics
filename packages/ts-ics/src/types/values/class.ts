import type { ConvertLineType, ParseLineType } from "../parse";

/** The access classifications of RFC 5545 §3.8.1.3. */
export const classTypes = ["PUBLIC", "PRIVATE", "CONFIDENTIAL"] as const;

export type IcsClassTypes = typeof classTypes;
/** CLASS: `PUBLIC`, `PRIVATE`, `CONFIDENTIAL` or an `iana-token` / `x-name` (RFC 5545 §3.8.1.3). */
export type IcsClassType = IcsClassTypes[number] | (string & {});

export type ConvertClass = ConvertLineType<IcsClassType>;

export type ParseClassType = ParseLineType<IcsClassType>;
