import { schemaPackageNames } from "../../src/schemas";
import { icsTestData } from "../../../ts-ics/tests/utils";

// #287: CONTACT, RESOURCES, RELATED-TO, REQUEST-STATUS, CALSCALE and METHOD pass schema validation.

describe("Tests if CONTACT, RESOURCES, RELATED-TO, REQUEST-STATUS, CALSCALE and METHOD are parsed", () => {
  schemaPackageNames.forEach((name) => {
    const calendarString = icsTestData([
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:test",
      "CALSCALE:GREGORIAN",
      "METHOD:REPLY",
      "BEGIN:VEVENT",
      "UID:1@example.com",
      "DTSTAMP:19970901T130000Z",
      "DTSTART:19971102T100000Z",
      "DURATION:PT1H",
      "SUMMARY:Meeting",
      "CONTACT;LANGUAGE=en:Jim Dolittle",
      "RESOURCES;LANGUAGE=en:EASEL,PROJECTOR",
      "RELATED-TO;RELTYPE=PARENT:0@example.com",
      "REQUEST-STATUS:3.7;Invalid user;ATTENDEE:mailto:jsmith@example.com",
      "END:VEVENT",
      "BEGIN:VTODO",
      "UID:2@example.com",
      "DTSTAMP:19970901T130000Z",
      "CONTACT:Jim",
      "RESOURCES:VCR",
      "RELATED-TO:1@example.com",
      "REQUEST-STATUS:2.0;Success",
      "END:VTODO",
      "BEGIN:VJOURNAL",
      "UID:3@example.com",
      "DTSTAMP:19970901T130000Z",
      "CONTACT:Jim",
      "RELATED-TO;RELTYPE=SIBLING:2@example.com",
      "REQUEST-STATUS:2.0;Success",
      "END:VJOURNAL",
      "BEGIN:VFREEBUSY",
      "UID:4@example.com",
      "DTSTAMP:19970901T130000Z",
      "CONTACT:Jim",
      "REQUEST-STATUS:2.0;Success",
      "END:VFREEBUSY",
      "END:VCALENDAR",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const calendar = schemaPackage.parseIcsCalendar(calendarString);
      const success = { value: { code: "2.0", description: "Success" } };

      expect(calendar.calendarScale).toEqual({ value: "GREGORIAN" });
      expect(calendar.method).toEqual({ value: "REPLY" });

      const [event] = calendar.events;
      expect(event.contacts).toEqual([{ value: "Jim Dolittle", language: "en" }]);
      expect(event.resources).toEqual([
        { value: ["EASEL", "PROJECTOR"], language: "en" },
      ]);
      expect(event.relatedTo).toEqual([
        { value: "0@example.com", relationType: "PARENT" },
      ]);
      expect(event.requestStatuses).toEqual([
        {
          value: {
            code: "3.7",
            description: "Invalid user",
            data: "ATTENDEE:mailto:jsmith@example.com",
          },
        },
      ]);

      const [todo] = calendar.todos;
      expect(todo.contacts).toEqual([{ value: "Jim" }]);
      expect(todo.resources).toEqual([{ value: ["VCR"] }]);
      expect(todo.relatedTo).toEqual([{ value: "1@example.com" }]);
      expect(todo.requestStatuses).toEqual([success]);

      const [journal] = calendar.journals;
      expect(journal.contacts).toEqual([{ value: "Jim" }]);
      expect(journal.relatedTo).toEqual([
        { value: "2@example.com", relationType: "SIBLING" },
      ]);
      expect(journal.requestStatuses).toEqual([success]);

      const [freeBusy] = calendar.freeBusy;
      expect(freeBusy.contact).toEqual({ value: "Jim" });
      expect(freeBusy.requestStatuses).toEqual([success]);
    });
  });
});
