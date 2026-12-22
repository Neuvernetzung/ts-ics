/**
 * Deterministic, generated ICS fixtures that cover the expensive parse and generate paths (#282):
 * many events, timezone resolution through a VTIMEZONE and through the IANA fallback,
 * and long multi-byte lines that must be folded and unfolded.
 */

const encoder = new TextEncoder();

/** Folds a content line at 75 octets without splitting a UTF-8 sequence (RFC 5545 §3.1). */
const foldLine = (line) => {
  if (encoder.encode(line).length <= 75) return line;

  const parts = [];
  let current = "";
  let currentBytes = 0;
  let limit = 75;

  for (const char of line) {
    const bytes = encoder.encode(char).length;

    if (currentBytes + bytes > limit) {
      parts.push(current);
      current = "";
      currentBytes = 0;
      limit = 74; // continuation lines start with a space
    }

    current += char;
    currentBytes += bytes;
  }

  parts.push(current);

  return parts.join("\r\n ");
};

const calendar = (name, components) =>
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ts-ics//benchmark//EN",
    "CALSCALE:GREGORIAN",
    `X-WR-CALNAME:${name}`,
    ...components.flat(),
    "END:VCALENDAR",
    "",
  ]
    .map(foldLine)
    .join("\r\n");

const pad = (n, length = 2) => n.toString().padStart(length, "0");

const DAY = 24 * 60 * 60 * 1000;
const BASE = Date.UTC(2024, 0, 1, 8, 0, 0);

/** `YYYYMMDDTHHMMSS` of the UTC fields of `ms`. */
const dateTime = (ms) => {
  const d = new Date(ms);

  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`;
};

/** Start of event `i`: spread over two years, at varying hours, so both DST states are hit. */
const eventStart = (i) =>
  BASE + ((i * 7) % 730) * DAY + (i % 10) * 60 * 60 * 1000;

const event = (i, { start, end, extra = [] }) => [
  "BEGIN:VEVENT",
  `UID:benchmark-${i}@ts-ics`,
  `DTSTAMP:${dateTime(BASE)}Z`,
  `CREATED:${dateTime(BASE)}Z`,
  `LAST-MODIFIED:${dateTime(BASE + DAY)}Z`,
  start,
  end,
  `SUMMARY:Benchmark event ${i}`,
  `LOCATION:Room ${i % 20}`,
  "STATUS:CONFIRMED",
  "TRANSP:OPAQUE",
  "CLASS:PUBLIC",
  ...extra,
  "END:VEVENT",
];

/** Many UTC events, no timezone resolution: the baseline for component parsing. */
export const utcLarge = (count = 1000) =>
  calendar(
    "UTC large",
    Array.from({ length: count }, (_, i) => {
      const start = eventStart(i);

      return event(i, {
        start: `DTSTART:${dateTime(start)}Z`,
        end: `DTEND:${dateTime(start + 60 * 60 * 1000)}Z`,
        extra:
          i % 5 === 0
            ? ["RRULE:FREQ=WEEKLY;COUNT=10;BYDAY=MO,WE,FR", "CATEGORIES:WORK"]
            : [],
      });
    })
  );

/** Custom TZID, so the offset must come from the VTIMEZONE and not from `Intl`. */
const VTIMEZONE_TZID = "Benchmark Central European Time";

const vTimezone = [
  "BEGIN:VTIMEZONE",
  `TZID:${VTIMEZONE_TZID}`,
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:+0100",
  "TZOFFSETTO:+0200",
  "TZNAME:CEST",
  "DTSTART:19700329T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:+0200",
  "TZOFFSETTO:+0100",
  "TZNAME:CET",
  "DTSTART:19701025T030000",
  "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

const tzidEvent = (tzid) => (_, i) => {
  const start = eventStart(i);

  return event(i, {
    start: `DTSTART;TZID=${tzid}:${dateTime(start)}`,
    end: `DTEND;TZID=${tzid}:${dateTime(start + 90 * 60 * 1000)}`,
    extra:
      i % 4 === 0
        ? [
            "RRULE:FREQ=DAILY;COUNT=5",
            `EXDATE;TZID=${tzid}:${dateTime(start + DAY)}`,
          ]
        : [],
  });
};

/** Events with a TZID that is resolved through the VTIMEZONE of the calendar. */
export const tzidVTimezone = (count = 500) =>
  calendar("TZID with VTIMEZONE", [
    vTimezone,
    ...Array.from({ length: count }, tzidEvent(VTIMEZONE_TZID)),
  ]);

/** Events with an IANA TZID and no VTIMEZONE, resolved through the `Intl` fallback. */
export const tzidIana = (count = 500) =>
  calendar(
    "TZID with IANA fallback",
    Array.from({ length: count }, (_, i) =>
      tzidEvent(
        ["Europe/Berlin", "America/New_York", "Asia/Tokyo", "Australia/Sydney"][
          i % 4
        ]
      )(_, i)
    )
  );

const LONG_TEXT = [
  "Größere Überprüfung der Änderungen im Büro für Straßenbau 🚧",
  "Teilnehmer: Jürgen\\, Björn\\, Zoë und Sørensen 👩‍💻👨‍💻",
  "Bitte beachten: Präsentation über Maßnahmen zur Lärmminderung 📊",
  "Agenda: Begrüßung ☕\\; Rückblick 🔙\\; Ausblick 🔭\\; Fragen ❓",
  "日本語のテキストも含まれています 🗾 — émojis and accents: café\\, naïve\\, façade",
].join("\\n");

/** Long descriptions with umlauts, CJK and emoji: lines that must be folded on multi-byte boundaries. */
export const longText = (count = 300) =>
  calendar(
    "Long multi-byte text",
    Array.from({ length: count }, (_, i) => {
      const start = eventStart(i);

      return event(i, {
        start: `DTSTART:${dateTime(start)}Z`,
        end: `DTEND:${dateTime(start + 60 * 60 * 1000)}Z`,
        extra: [
          `DESCRIPTION:${Array.from({ length: 1 + (i % 4) }, () => LONG_TEXT).join("\\n\\n")}`,
          `COMMENT:Kommentar ${i}: Grüße aus München 🥨 und Zürich 🇨🇭`,
        ],
      });
    })
  );

export const fixtures = {
  "UTC large": utcLarge(),
  "TZID + VTIMEZONE": tzidVTimezone(),
  "TZID IANA fallback": tzidIana(),
  "long multi-byte text": longText(),
};
