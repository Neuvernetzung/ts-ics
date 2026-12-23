---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Build with Rslib and TypeScript 7 and declare the entry points in `exports`.

- **Breaking:** the packages have an `exports` map, so only the package root (and `package.json`) can be imported. Deep imports such as `ts-ics/dist/index.js` no longer resolve.
- CommonJS consumers get their own declarations (`index.d.cts`), so the types match the module format under `moduleResolution: node16`/`nodenext`.
- Declarations are no longer bundled into one file but emitted per module.
