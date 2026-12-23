import { schemaPackageNames } from "../../src/schemas";
import { icsTestData } from "../../../ts-ics/tests/utils";

// #199: schema validation must keep text parameters and other parameters of single values.

describe("Tests if property parameters are preserved through schema parsing", () => {
  schemaPackageNames.forEach((name) => {
    const calendarString = icsTestData([
      "BEGIN:VCALENDAR",
      "VERSION;X-V=1:2.0",
      "PRODID:test",
      "BEGIN:VEVENT",
      "UID;X-UID=1:19970901T130000Z-123403@example.com",
      "DTSTAMP:19970901T130000Z",
      "DTSTART:19971102T100000Z",
      'DESCRIPTION;ALTREP="cid:part1";LANGUAGE=de;X-A=b:Beschreibung',
      "SUMMARY;LANGUAGE=en:Meeting",
      "SEQUENCE;X-S=1:1",
      "DURATION;X-D=1:PT1H",
      "RRULE;X-R=1:FREQ=DAILY;COUNT=2",
      "BEGIN:VALARM",
      "ACTION;X-A=1:DISPLAY",
      "TRIGGER:-PT5M",
      "REPEAT;X-R=1:2",
      "DURATION:PT1M",
      "DESCRIPTION;LANGUAGE=de:Erinnerung",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const calendar = schemaPackage.parseIcsCalendar(calendarString);
      const event = calendar.events[0];

      expect(calendar.version).toEqual({ value: "2.0", nonStandard: { "X-V": "1" } });
      expect(event.uid).toEqual({
        value: "19970901T130000Z-123403@example.com",
        nonStandard: { "X-UID": "1" },
      });
      expect(event.description).toEqual({
        value: "Beschreibung",
        altRep: "cid:part1",
        language: "de",
        nonStandard: { "X-A": "b" },
      });
      expect(event.summary).toEqual({ value: "Meeting", language: "en" });
      expect(event.sequence).toEqual({ value: 1, nonStandard: { "X-S": "1" } });
      expect(event.duration).toEqual({ hours: 1, nonStandard: { "X-D": "1" } });
      expect(event.recurrenceRule).toEqual({
        frequency: "DAILY",
        count: 2,
        nonStandard: { "X-R": "1" },
      });
      expect(event.alarms[0].action).toEqual({
        value: "DISPLAY",
        nonStandard: { "X-A": "1" },
      });
      expect(event.alarms[0].repeat).toEqual({ value: 2, nonStandard: { "X-R": "1" } });
      expect(event.alarms[0].description).toEqual({ value: "Erinnerung", language: "de" });
    });
  });
});
