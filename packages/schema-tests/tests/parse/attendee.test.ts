import { schemaPackageNames } from "../../src/schemas";
import { icsTestData } from "../../../ts-ics/tests/utils";

describe("Tests if attendee CUTYPE is preserved through schema parsing", () => {
  schemaPackageNames.forEach((name) => {
    const eventString = icsTestData([
      "BEGIN:VEVENT",
      "UID:19970901T130000Z-123403@example.com",
      "DTSTAMP:19970901T130000Z",
      "DTSTART;VALUE=DATE:19971102",
      "SUMMARY:Meeting",
      "DURATION:P1D",
      "ATTENDEE;CUTYPE=ROOM;CN=Room A:MAILTO:room-a@example.com",
      "END:VEVENT",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const event = schemaPackage.parseIcsEvent(eventString);
      const attendee = event.attendees[0];

      expect(attendee.cutype).toEqual("ROOM");
      expect(attendee.name).toEqual("Room A");
      expect(attendee.uri).toEqual("MAILTO:room-a@example.com");
    });
  });
});

describe("Tests if multi-valued attendee parameters are preserved through schema parsing", () => {
  schemaPackageNames.forEach((name) => {
    const eventString = icsTestData([
      "BEGIN:VEVENT",
      "UID:19970901T130000Z-123403@example.com",
      "DTSTAMP:19970901T130000Z",
      "DTSTART;VALUE=DATE:19971102",
      "SUMMARY:Meeting",
      "DURATION:P1D",
      'ATTENDEE;MEMBER="mailto:a@example.com","mailto:b@example.com";DELEGATED-FROM="mailto:c@example.com";DELEGATED-TO="mailto:d@example.com":mailto:e@example.com',
      "END:VEVENT",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const event = schemaPackage.parseIcsEvent(eventString);
      const attendee = event.attendees[0];

      expect(attendee.member).toEqual(["mailto:a@example.com", "mailto:b@example.com"]);
      expect(attendee.delegatedFrom).toEqual(["mailto:c@example.com"]);
      expect(attendee.delegatedTo).toEqual(["mailto:d@example.com"]);
    });
  });
});

describe("Tests if CAL-ADDRESS URIs of any scheme are accepted - #292", () => {
  schemaPackageNames.forEach((name) => {
    const eventString = (attendee: string) =>
      icsTestData([
        "BEGIN:VEVENT",
        "UID:19970901T130000Z-123403@example.com",
        "DTSTAMP:19970901T130000Z",
        "DTSTART;VALUE=DATE:19971102",
        "SUMMARY:Meeting",
        "DURATION:P1D",
        "ORGANIZER;SENT-BY=\"tel:+1-555-0100\":urn:uuid:123",
        attendee,
        "END:VEVENT",
      ]);

    it(`${name}: keeps non-mailto URIs`, async () => {
      const schemaPackage = await import(name);

      const event = schemaPackage.parseIcsEvent(
        eventString('ATTENDEE;MEMBER="http://example.com/group":urn:uuid:456')
      );

      expect(event.organizer.uri).toEqual("urn:uuid:123");
      expect(event.organizer.sentBy).toEqual("tel:+1-555-0100");
      expect(event.attendees[0].uri).toEqual("urn:uuid:456");
      expect(event.attendees[0].member).toEqual(["http://example.com/group"]);
    });

    it(`${name}: rejects a CAL-ADDRESS without a scheme`, async () => {
      const schemaPackage = await import(name);

      expect(() =>
        schemaPackage.parseIcsEvent(eventString("ATTENDEE:jane@example.com"))
      ).toThrow();
    });
  });
});
