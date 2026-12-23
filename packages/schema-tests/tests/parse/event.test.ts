import { schemaPackageNames } from "../../src/schemas";
import { icsTestData } from "../../../ts-ics/tests/utils";
import { VEVENT_OBJECT_KEYS } from "ts-ics";

describe("Tests if all values from IcsEvent are parsed from schema package", () => {
  schemaPackageNames.forEach((name) => {
    const eventString = icsTestData([
      "BEGIN:VEVENT",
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
      "TRANSP:TRANSPARENT",
      "LOCATION:Unknown place",
      "GEO:48.85299;2.36885",
      `ORGANIZER;CN="Alice Balder, Example Inc.":MAILTO:alice@example.com`,
      "PRIORITY:5",
      "SEQUENCE:1",
      "STATUS:CONFIRMED",
      "ATTACH;FMTTYPE=audio/basic:ftp://example.com/pub/sounds/bell-01.aud",
      `ATTENDEE;MEMBER="mailto:DEV-GROUP@example.com":mailto:joecool@example.com`,
      "RECURRENCE-ID;VALUE=DATE:19960401",
      "CLASS:CONFIDENTIAL",
      "CATEGORIES:ANNIVERSARY,PERSONAL,SPECIAL OCCASION",
      "RRULE:FREQ=YEARLY",
      "BEGIN:VALARM",
      "TRIGGER;VALUE=DATE-TIME:19970317T133000Z",
      "REPEAT:4",
      "DURATION:PT15M",
      "ACTION:AUDIO",
      "ATTACH;FMTTYPE=audio/basic:ftp://example.com/pub/sounds/bell-01.aud",
      "END:VALARM",
      "END:VEVENT",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const event = schemaPackage.parseIcsEvent(eventString);

      VEVENT_OBJECT_KEYS.filter((k) => k !== "end").forEach((eventKey) => {
        if (!event[eventKey])
          throw new Error(
            `The event does not contain the value "${eventKey}".`
          );
      });
    });
  });
});

describe("Event without SUMMARY, DTEND and DURATION is parsed from schema package gh#289", () => {
  schemaPackageNames.forEach((name) => {
    const eventString = icsTestData([
      "BEGIN:VEVENT",
      "UID:event-289@example.com",
      "DTSTAMP:19970901T130000Z",
      "DTSTART:19970903T163000Z",
      "END:VEVENT",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const event = schemaPackage.parseIcsEvent(eventString);

      expect(event.start.date).toEqual(new Date("1997-09-03T16:30:00Z"));
      expect(event.summary).toBeUndefined();
      expect(event.end).toBeUndefined();
      expect(event.duration).toBeUndefined();
    });
  });
});

describe("Event with DTEND and DURATION is rejected by schema package gh#289", () => {
  schemaPackageNames.forEach((name) => {
    const eventString = icsTestData([
      "BEGIN:VEVENT",
      "UID:event-289@example.com",
      "DTSTAMP:19970901T130000Z",
      "DTSTART:19970903T163000Z",
      "DTEND:19970903T190000Z",
      "DURATION:PT1H",
      "END:VEVENT",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      expect(() => schemaPackage.parseIcsEvent(eventString)).toThrow();
    });
  });
});
