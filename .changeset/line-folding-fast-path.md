---
"ts-ics": patch
---

Faster line folding when generating (#281). Each content line is now folded as it is generated instead of splitting, re-folding and joining the whole document afterwards. Lines of at most 25 characters, or at most 75 ASCII characters, skip folding entirely, and long lines are cut with `slice` at UTF-8 octet boundaries instead of being rebuilt character by character. The output is unchanged: lines stay within 75 octets and surrogate pairs are never split. Generating 2000 UTC events now takes ~21 ms instead of ~70 ms. The `skipFormatLines` option no longer has any effect and is deprecated.
