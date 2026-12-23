import { schemaPackageNames } from "../../src/schemas";
import { icsTestData } from "../../../ts-ics/tests/utils";

// #286: CATEGORIES, TZNAME and COMMENT in STANDARD/DAYLIGHT keep every line with its LANGUAGE.

describe("Tests if multiple CATEGORIES, TZNAME and COMMENT lines are preserved through schema parsing", () => {
  schemaPackageNames.forEach((name) => {
    const calendarString = icsTestData([
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:test",
      "BEGIN:VTIMEZONE",
      "TZID:Europe/Berlin",
      "BEGIN:STANDARD",
      "DTSTART:19701025T030000",
      "TZOFFSETFROM:+0200",
      "TZOFFSETTO:+0100",
      "TZNAME;LANGUAGE=en:CET",
      "TZNAME;LANGUAGE=de:MEZ",
      "COMMENT;LANGUAGE=en:Winter time",
      "COMMENT;LANGUAGE=de:Winterzeit",
      "END:STANDARD",
      "END:VTIMEZONE",
      "BEGIN:VEVENT",
      "UID:1@example.com",
      "DTSTAMP:19970901T130000Z",
      "DTSTART:19971102T100000Z",
      "DURATION:PT1H",
      "SUMMARY:Meeting",
      "CATEGORIES;LANGUAGE=en:MEETING,WORK",
      "CATEGORIES;LANGUAGE=de;X-A=1:BESPRECHUNG",
      "END:VEVENT",
      "END:VCALENDAR",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const calendar = schemaPackage.parseIcsCalendar(calendarString);
      const prop = calendar.timezones[0].props[0];

      expect(calendar.events[0].categories).toEqual([
        { value: ["MEETING", "WORK"], language: "en" },
        { value: ["BESPRECHUNG"], language: "de", nonStandard: { "X-A": "1" } },
      ]);
      expect(prop.names).toEqual([
        { value: "CET", language: "en" },
        { value: "MEZ", language: "de" },
      ]);
      expect(prop.comments).toEqual([
        { value: "Winter time", language: "en" },
        { value: "Winterzeit", language: "de" },
      ]);
    });
  });
});
