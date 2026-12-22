// Records keyed by input (property or parameter names) have no prototype, so
// keys like `__proto__`, `constructor` or `hasOwnProperty` are stored as own
// properties instead of hitting setters or shadowing Object.prototype methods.
export const createRecord = <TValue>(): Record<string, TValue> =>
  Object.create(null);
