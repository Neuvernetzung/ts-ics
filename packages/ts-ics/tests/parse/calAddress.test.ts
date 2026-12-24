import { getLine } from "@/lib/parse/utils/line";
import { convertIcsAttendee } from "@/lib/parse/values/attendee";
import { convertIcsOrganizer } from "@/lib/parse/values/organizer";
import { emailFromUri, mailtoUri } from "@/utils";

describe("CAL-ADDRESS parsing - #292", () => {
  it("keeps the complete URI including its scheme", () => {
    const { line } = getLine(
      `ORGANIZER;SENT-BY="mailto:jane@example.com":MAILTO:a-mailto:b@example.com`
    );
    const organizer = convertIcsOrganizer(undefined, line);

    expect(organizer.uri).toBe("MAILTO:a-mailto:b@example.com");
    expect(organizer.sentBy).toBe("mailto:jane@example.com");
  });

  it("keeps non-mailto URIs", () => {
    const { line } = getLine(
      `ATTENDEE;MEMBER="mailto:list@example.com";DELEGATED-FROM="tel:+1-555-0100";DELEGATED-TO="http://example.com/x":urn:uuid:123`
    );
    const attendee = convertIcsAttendee(undefined, line);

    expect(attendee.uri).toBe("urn:uuid:123");
    expect(attendee.member).toEqual(["mailto:list@example.com"]);
    expect(attendee.delegatedFrom).toEqual(["tel:+1-555-0100"]);
    expect(attendee.delegatedTo).toEqual(["http://example.com/x"]);
  });
});

describe("mailtoUri - #292", () => {
  it("adds mailto: to an email address", () => {
    expect(mailtoUri("a@b.de")).toBe("mailto:a@b.de");
  });

  it("returns values with a URI scheme unchanged", () => {
    expect(mailtoUri("mailto:a@b.de")).toBe("mailto:a@b.de");
    expect(mailtoUri("MAILTO:a@b.de")).toBe("MAILTO:a@b.de");
    expect(mailtoUri("urn:uuid:123")).toBe("urn:uuid:123");
  });
});

describe("emailFromUri - #292", () => {
  it("returns the address of a mailto: URI, scheme case-insensitive", () => {
    expect(emailFromUri("mailto:a@b.de")).toBe("a@b.de");
    expect(emailFromUri("MailTo:a@b.de")).toBe("a@b.de");
  });

  it("returns undefined for other URIs", () => {
    expect(emailFromUri("urn:uuid:123")).toBeUndefined();
    expect(emailFromUri("tel:+1-555-0100")).toBeUndefined();
    expect(emailFromUri("a@b.de")).toBeUndefined();
  });
});
