import type { IcsOtherParameters } from "../unknown";

/**
 * A property value together with the parameters it has no typed field for. Every property allows
 * `other-param` (RFC 5545 §3.2, §3.8), so a single value is an object, never a bare string or number.
 */
export type IcsProperty<TValue> = IcsOtherParameters & { value: TValue };
