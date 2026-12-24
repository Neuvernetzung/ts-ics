import { generateIcsAttendee, generateIcsOrganizer } from "@/lib";
import type { CalAddressUri, IcsAttendee } from "@/types";

it("Dont generate attendee role twice - #194", () => {
  const attendee: IcsAttendee = {
    uri: "mailto:w@w.com",
    role: "REQ-PARTICIPANT",
  };

  const attendeeString = generateIcsAttendee(attendee, "ATTENDEE");

  expect(attendeeString).toContain(
    "ATTENDEE;ROLE=REQ-PARTICIPANT:mailto:w@w.com"
  );
  expect(attendeeString).not.toContain(
    "ATTENDEE;ROLE=REQ-PARTICIPANT;ROLE=REQ-PARTICIPANT:mailto:w@w.com"
  );
});

it("Generate CUTYPE param", () => {
  const attendee: IcsAttendee = {
    uri: "mailto:room-a@example.com",
    cutype: "ROOM",
  };

  const attendeeString = generateIcsAttendee(attendee, "ATTENDEE");

  expect(attendeeString).toContain("CUTYPE=ROOM");
});

describe("Generate RSPV Param - #194", () => {
  it("RSVP=TRUE", () => {
    const attendee: IcsAttendee = {
      uri: "mailto:w@w.com",
      role: "REQ-PARTICIPANT",
      rsvp: true,
    };

    const attendeeString = generateIcsAttendee(attendee, "ATTENDEE");

    expect(attendeeString).toContain("RSVP=TRUE");
  });

  it("RSVP=FALSE", () => {
    const attendee: IcsAttendee = {
      uri: "mailto:w@w.com",
      role: "REQ-PARTICIPANT",
      rsvp: false,
    };

    const attendeeString = generateIcsAttendee(attendee, "ATTENDEE");

    expect(attendeeString).toContain("RSVP=FALSE");
  });
});

describe("CAL-ADDRESS generation - #277", () => {
  it("writes the URI unchanged", () => {
    expect(
      generateIcsAttendee({ uri: "mailto:w@w.com" }, "ATTENDEE")
    ).toContain("ATTENDEE:mailto:w@w.com");
  });

  it("prefixes a value without a URI scheme with mailto: - #292", () => {
    expect(
      generateIcsAttendee({ uri: "w@w.com" as CalAddressUri }, "ATTENDEE")
    ).toContain("ATTENDEE:mailto:w@w.com");
  });

  it("does not prefix values that already have a URI scheme", () => {
    const attendeeString = generateIcsAttendee(
      {
        uri: "urn:uuid:123",
        sentBy: "mailto:jane@example.com",
        member: ["https://example.com/group"],
      },
      "ATTENDEE"
    ).replace(/\r\n /g, "");

    expect(attendeeString).toContain(":urn:uuid:123");
    expect(attendeeString).toContain('SENT-BY="mailto:jane@example.com"');
    expect(attendeeString).toContain('MEMBER="https://example.com/group"');
    expect(attendeeString).not.toMatch(/mailto:(urn|mailto|https)/i);
  });

  it("organizer keeps URI values", () => {
    expect(generateIcsOrganizer({ uri: "urn:uuid:123" })).toContain(
      "ORGANIZER:urn:uuid:123"
    );
  });
});
