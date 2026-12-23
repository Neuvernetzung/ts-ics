import { schemaPackageNames } from "../../src/schemas";
import { icsTestData } from "../../../ts-ics/tests/utils";

// #288: the RFC 7986 properties pass schema validation unchanged.

describe("Tests if the RFC 7986 properties are parsed", () => {
  schemaPackageNames.forEach((name) => {
    const calendarString = icsTestData([
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:test",
      "X-WR-CALNAME:Fallback",
      "DESCRIPTION;LANGUAGE=en:Holidays",
      "UID:1",
      "LAST-MODIFIED:20220101T120000Z",
      "URL:https://example.com/calendar",
      "CATEGORIES:HOLIDAY",
      "REFRESH-INTERVAL;VALUE=DURATION:PT12H",
      "SOURCE:https://example.com/calendar.ics",
      "COLOR:turquoise",
      "IMAGE;VALUE=BINARY;ENCODING=BASE64;FMTTYPE=image/gif:R0lGODlhAQABAAAAACw=",
      "BEGIN:VEVENT",
      "UID:2",
      "DTSTAMP:19970901T130000Z",
      "DTSTART:19971102T100000Z",
      "DURATION:PT1H",
      "SUMMARY:Meeting",
      "COLOR:dodgerblue",
      "IMAGE;VALUE=URI;DISPLAY=THUMBNAIL,X-CUSTOM:https://example.com/a.png",
      "CONFERENCE;VALUE=URI;FEATURE=PHONE;LABEL=Dial-in:tel:+1-412-555-0123,,,654321",
      "END:VEVENT",
      "END:VCALENDAR",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const calendar = schemaPackage.parseIcsCalendar(calendarString);

      expect(calendar.names).toEqual([{ value: "Fallback" }]);
      expect(calendar.descriptions).toEqual([
        { value: "Holidays", language: "en" },
      ]);
      expect(calendar.uid).toEqual({ value: "1" });
      expect(calendar.lastModified.date).toEqual(
        new Date("2022-01-01T12:00:00Z")
      );
      expect(calendar.url).toEqual({ value: "https://example.com/calendar" });
      expect(calendar.categories).toEqual([{ value: ["HOLIDAY"] }]);
      expect(calendar.refreshInterval).toEqual({ hours: 12 });
      expect(calendar.source).toEqual({
        value: "https://example.com/calendar.ics",
      });
      expect(calendar.color).toEqual({ value: "turquoise" });
      expect(calendar.images).toEqual([
        {
          type: "binary",
          binary: "R0lGODlhAQABAAAAACw=",
          formatType: "image/gif",
        },
      ]);

      const [event] = calendar.events;
      expect(event.color).toEqual({ value: "dodgerblue" });
      expect(event.images).toEqual([
        {
          type: "uri",
          url: "https://example.com/a.png",
          display: ["THUMBNAIL", "X-CUSTOM"],
        },
      ]);
      expect(event.conferences).toEqual([
        {
          value: "tel:+1-412-555-0123,,,654321",
          features: ["PHONE"],
          label: "Dial-in",
        },
      ]);
    });
  });
});
