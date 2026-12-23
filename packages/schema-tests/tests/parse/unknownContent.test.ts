import { schemaPackageNames } from "../../src/schemas";
import { icsTestData } from "../../../ts-ics/tests/utils";

// #285: schema validation must not strip kept parameters, properties or components.

describe("Tests if unknown content is preserved through schema parsing", () => {
  schemaPackageNames.forEach((name) => {
    const calendarString = icsTestData([
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:test",
      "BUSYTYPE:BUSY",
      "X-WR-TIMEZONE:Europe/Berlin",
      "BEGIN:VEVENT",
      "UID:19970901T130000Z-123403@example.com",
      "DTSTAMP:19970901T130000Z",
      "DTSTART;X-SRC=a:19971102T100000Z",
      "SUMMARY:Meeting",
      "DURATION:PT1H",
      "ORGANIZER;SCHEDULE-AGENT=CLIENT:mailto:jane@example.com",
      "ATTENDEE;CN=Room A;X-NUM-GUESTS=0:mailto:room-a@example.com",
      "RECURRENCE-ID;X-A=1:19971102T100000Z",
      "STRUCTURED-DATA;VALUE=URI:https://example.com/a",
      "BEGIN:X-FOO",
      "X-BAR:baz",
      "END:X-FOO",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:Reminder",
      "TRIGGER;X-B=2:-PT5M",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const calendar = schemaPackage.parseIcsCalendar(calendarString);
      const event = calendar.events[0];

      expect(calendar.iana).toEqual({ BUSYTYPE: [{ value: "BUSY" }] });
      expect(calendar.nonStandard).toEqual({
        wrTimezone: [{ name: "X-WR-TIMEZONE", value: "Europe/Berlin" }],
      });
      expect(event.start.nonStandard).toEqual({ "X-SRC": "a" });
      expect(event.organizer.iana).toEqual({ "SCHEDULE-AGENT": "CLIENT" });
      expect(event.attendees[0].nonStandard).toEqual({ "X-NUM-GUESTS": "0" });
      expect(event.recurrenceId.nonStandard).toEqual({ "X-A": "1" });
      expect(event.iana).toEqual({
        "STRUCTURED-DATA": [{ value: "https://example.com/a", options: { VALUE: "URI" } }],
      });
      expect(event.unknownComponents).toEqual([
        {
          name: "X-FOO",
          properties: [{ name: "X-BAR", value: "baz" }],
          components: [],
        },
      ]);
      expect(event.alarms[0].trigger.nonStandard).toEqual({ "X-B": "2" });
    });
  });
});
