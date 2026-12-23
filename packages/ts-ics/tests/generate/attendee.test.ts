import { generateIcsAttendee, generateIcsOrganizer } from "@/lib";
import type { IcsAttendee } from "@/types";

it("Dont generate attendee role twice - #194", () => {
  const attendee: IcsAttendee = {
    email: "w@w.com",
    role: "REQ-PARTICIPANT",
  };

  const attendeeString = generateIcsAttendee(attendee, "ATTENDEE");

  expect(attendeeString).toContain(
    "ATTENDEE;ROLE=REQ-PARTICIPANT:MAILTO:w@w.com"
  );
  expect(attendeeString).not.toContain(
    "ATTENDEE;ROLE=REQ-PARTICIPANT;ROLE=REQ-PARTICIPANT:MAILTO:w@w.com"
  );
});

it("Generate CUTYPE param", () => {
  const attendee: IcsAttendee = {
    email: "room-a@example.com",
    cutype: "ROOM",
  };

  const attendeeString = generateIcsAttendee(attendee, "ATTENDEE");

  expect(attendeeString).toContain("CUTYPE=ROOM");
});

describe("Generate RSPV Param - #194", () => {
  it("RSVP=TRUE", () => {
    const attendee: IcsAttendee = {
      email: "w@w.com",
      role: "REQ-PARTICIPANT",
      rsvp: true,
    };

    const attendeeString = generateIcsAttendee(attendee, "ATTENDEE");

    expect(attendeeString).toContain("RSVP=TRUE");
  });

  it("RSVP=FALSE", () => {
    const attendee: IcsAttendee = {
      email: "w@w.com",
      role: "REQ-PARTICIPANT",
      rsvp: false,
    };

    const attendeeString = generateIcsAttendee(attendee, "ATTENDEE");

    expect(attendeeString).toContain("RSVP=FALSE");
  });
});

describe("CAL-ADDRESS generation - #277", () => {
  it("prefixes plain emails with MAILTO:", () => {
    expect(generateIcsAttendee({ email: "w@w.com" }, "ATTENDEE")).toContain(
      "ATTENDEE:MAILTO:w@w.com"
    );
  });

  it("does not prefix values that already have a URI scheme", () => {
    const attendeeString = generateIcsAttendee(
      {
        email: "urn:uuid:123",
        sentBy: "mailto:jane@example.com",
        member: ["https://example.com/group"],
      },
      "ATTENDEE"
    ).replace(/\r\n /g, "");

    expect(attendeeString).toContain(":urn:uuid:123");
    expect(attendeeString).toContain('SENT-BY="mailto:jane@example.com"');
    expect(attendeeString).toContain('MEMBER="https://example.com/group"');
    expect(attendeeString).not.toMatch(/MAILTO:(urn|mailto|https)/i);
  });

  it("organizer keeps URI values", () => {
    expect(generateIcsOrganizer({ email: "urn:uuid:123" })).toContain(
      "ORGANIZER:urn:uuid:123"
    );
  });
});
