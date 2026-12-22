---
"ts-ics": patch
---

Properties whose generated value is empty are now left out instead of being written as `KEY:undefined` (e.g. `DURATION:undefined` for an empty `duration: {}`), with and without parameters. The `omitGenerateKeys` component option is now honored. #273
