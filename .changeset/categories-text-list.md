---
"ts-ics": patch
---

Fix CATEGORIES handling (#271): values are split only at unescaped commas and unescaped (`A\,B` becomes `A,B`), and the generator escapes `,`, `;` and `\` inside each category.
