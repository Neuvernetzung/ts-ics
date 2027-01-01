---
"ts-ics": patch
---

Follow the `DURATION` grammar of RFC 5545 §3.3.6. Weeks next to other parts are written as days (`P9D` instead of `P1W2D`), so the result of `getDurationFromInterval` is written as `P0DT1H0M0S` instead of `P0W0DT1H0M0S`. Hours and seconds without minutes are written as `PT1H0M30S` instead of `PT1H30S`. A duration with a plus sign, such as `+P1D`, is read as one day instead of `NaN`.
