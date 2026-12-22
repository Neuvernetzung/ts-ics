---
"ts-ics": patch
---

Build records keyed by property and parameter names without a prototype. X- names such as `X-CONSTRUCTOR` or `X-HAS-OWN-PROPERTY` are stored as plain values in `nonStandard` instead of shadowing `Object.prototype` methods, a `__proto__` key is kept instead of being dropped, and generating such values with a `nonStandard` options object no longer picks up inherited methods. `nonStandard` and `line.options` now have a `null` prototype: use `Object.hasOwn(obj, key)` instead of `obj.hasOwnProperty(key)`.
