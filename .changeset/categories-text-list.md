---
"ts-ics": patch
---

Fix CATEGORIES handling (#271): multiple `CATEGORIES` lines in VEVENT, VTODO and VJOURNAL are now merged into one array instead of keeping only the last one, values are split only at unescaped commas and unescaped (`A\,B` becomes `A,B`), and the generator escapes `,`, `;` and `\` inside each category.
