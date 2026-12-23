import { schemaPackageNames } from "../../src/schemas";
import { icsTestData } from "../../../ts-ics/tests/utils";
import { VTODO_OBJECT_KEYS } from "ts-ics";

describe("Tests if all values from IcsTodo are parsed from schema package", () => {
  schemaPackageNames.forEach((name) => {
    const todoString = icsTestData([
      "BEGIN:VTODO",
      "UID:19970901T130000Z-123403@example.com",
      "DTSTAMP:19970901T130000Z",
      "DTSTART;VALUE=DATE:19971102",
      "CREATED;VALUE=DATE:19971102",
      "LAST-MODIFIED;VALUE=DATE:19971102",
      "URL:https://test.de",
      "EXDATE:20070402T010000Z",
      "RDATE:20070403T010000Z",
      "RDATE;VALUE=PERIOD:20070404T010000Z/PT1H",
      "DURATION:P1D",
      "SUMMARY:Our Blissful Anniversary",
      "DESCRIPTION:Some description.",
      "COMMENT:Some comment.",
      "CONTACT:Jim Dolittle\\, ABC Industries",
      "RELATED-TO:jsmith.part7.19960817T083000.xyzMail@example.com",
      "REQUEST-STATUS:2.0;Success",
      "COLOR:turquoise",
      "IMAGE;VALUE=URI;DISPLAY=BADGE;FMTTYPE=image/png:https://example.com/a.png",
      "CONFERENCE;VALUE=URI;FEATURE=AUDIO,VIDEO;LABEL=Join:https://example.com/join",
      "RESOURCES:EASEL,PROJECTOR,VCR",
      "LOCATION:Unknown place",
      "COMPLETED:19970901T130000Z",
      "PERCENT-COMPLETE:80",
      "GEO:48.85299;2.36885",
      `ORGANIZER;CN="Alice Balder, Example Inc.":MAILTO:alice@example.com`,
      "PRIORITY:5",
      "SEQUENCE:1",
      "STATUS:NEEDS-ACTION",
      "ATTACH;FMTTYPE=audio/basic:ftp://example.com/pub/sounds/bell-01.aud",
      `ATTENDEE;MEMBER="mailto:DEV-GROUP@example.com":mailto:joecool@example.com`,
      "RECURRENCE-ID;VALUE=DATE:19960401",
      "CLASS:CONFIDENTIAL",
      "CATEGORIES:ANNIVERSARY,PERSONAL,SPECIAL OCCASION",
      "RRULE:FREQ=YEARLY",
      "BEGIN:VALARM",
      "TRIGGER:-PT15M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Reminder",
      "END:VALARM",
      "END:VTODO",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const todo = schemaPackage.parseIcsTodo(todoString);

      VTODO_OBJECT_KEYS.filter((k) => k !== "due").forEach((todoKey) => {
        if (!todo[todoKey])
          throw new Error(`The todo does not contain the value "${todoKey}".`);
      });
    });
  });
});

describe("Date-less todo is parsed from schema package gh#257", () => {
  schemaPackageNames.forEach((name) => {
    const todoString = icsTestData([
      "BEGIN:VTODO",
      "UID:19970901T130000Z-123404@example.com",
      "DTSTAMP:19970901T130000Z",
      "SUMMARY:Todo without any dates",
      "END:VTODO",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const todo = schemaPackage.parseIcsTodo(todoString);

      expect(todo.summary.value).toBe("Todo without any dates");
      expect(todo.start).toBeUndefined();
      expect(todo.due).toBeUndefined();
      expect(todo.duration).toBeUndefined();
    });
  });
});

describe("Todo with DTSTART only or DTSTART and DUE is parsed from schema package gh#289", () => {
  schemaPackageNames.forEach((name) => {
    const todo = (lines: string[]) =>
      icsTestData([
        "BEGIN:VTODO",
        "UID:todo-289@example.com",
        "DTSTAMP:19970901T130000Z",
        ...lines,
        "END:VTODO",
      ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const startOnly = schemaPackage.parseIcsTodo(
        todo(["DTSTART:19970903T163000Z"]),
      );
      expect(startOnly.start.date).toEqual(new Date("1997-09-03T16:30:00Z"));
      expect(startOnly.due).toBeUndefined();

      const startAndDue = schemaPackage.parseIcsTodo(
        todo(["DTSTART:19970903T163000Z", "DUE:19970904T163000Z"]),
      );
      expect(startAndDue.start.date).toEqual(new Date("1997-09-03T16:30:00Z"));
      expect(startAndDue.due.date).toEqual(new Date("1997-09-04T16:30:00Z"));

      expect(() =>
        schemaPackage.parseIcsTodo(todo(["DURATION:PT1H"])),
      ).toThrow();
      expect(() =>
        schemaPackage.parseIcsTodo(
          todo([
            "DTSTART:19970903T163000Z",
            "DUE:19970904T163000Z",
            "DURATION:PT1H",
          ]),
        ),
      ).toThrow();
    });
  });
});
