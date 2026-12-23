import { schemaPackageNames } from "../../src/schemas";
import { icsTestData } from "../../../ts-ics/tests/utils";

// #205: every ATTACH of an event, todo and journal is kept with its parameters.

describe("Tests if attachments are preserved through schema parsing", () => {
  schemaPackageNames.forEach((name) => {
    const attachLines = [
      "ATTACH;FMTTYPE=application/postscript:ftp://example.com/pub/reports/r-960812.ps",
      "ATTACH;X-APPLE-FILENAME=a.wav:https://example.com/a",
      "ATTACH;FMTTYPE=text/plain;ENCODING=BASE64;VALUE=BINARY:VGhlIHF1aWNrIGJyb3duIGZveA==",
    ];

    const calendarString = icsTestData([
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:test",
      "BEGIN:VEVENT",
      "UID:1",
      "DTSTAMP:19970901T130000Z",
      "DTSTART:19971102T100000Z",
      "DURATION:PT1H",
      "SUMMARY:Event",
      ...attachLines,
      "END:VEVENT",
      "BEGIN:VTODO",
      "UID:2",
      "DTSTAMP:19970901T130000Z",
      ...attachLines,
      "END:VTODO",
      "BEGIN:VJOURNAL",
      "UID:3",
      "DTSTAMP:19970901T130000Z",
      ...attachLines,
      "END:VJOURNAL",
      "END:VCALENDAR",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const calendar = schemaPackage.parseIcsCalendar(calendarString);

      for (const component of [
        calendar.events[0],
        calendar.todos[0],
        calendar.journals[0],
      ]) {
        expect(component.attachments).toEqual([
          {
            type: "uri",
            url: "ftp://example.com/pub/reports/r-960812.ps",
            formatType: "application/postscript",
          },
          {
            type: "uri",
            url: "https://example.com/a",
            nonStandard: { "X-APPLE-FILENAME": "a.wav" },
          },
          {
            type: "binary",
            binary: "VGhlIHF1aWNrIGJyb3duIGZveA==",
            encoding: "BASE64",
            value: "BINARY",
            formatType: "text/plain",
          },
        ]);
      }
    });
  });
});
