import { getLine } from "@/lib/parse/utils/line";
import { convertIcsAttendee } from "@/lib/parse/values/attendee";
import { convertIcsOrganizer } from "@/lib/parse/values/organizer";

describe("CAL-ADDRESS parsing - #277", () => {
  it("removes only the leading mailto:", () => {
    const { line } = getLine(
      `ORGANIZER;SENT-BY="mailto:jane@example.com":MAILTO:a-mailto:b@example.com`
    );
    const organizer = convertIcsOrganizer(undefined, line);

    expect(organizer.email).toBe("a-mailto:b@example.com");
    expect(organizer.sentBy).toBe("jane@example.com");
  });

  it("keeps non-mailto URIs", () => {
    const { line } = getLine(
      `ATTENDEE;MEMBER="mailto:list@example.com";DELEGATED-FROM="mailto:boss@example.com":urn:uuid:123`
    );
    const attendee = convertIcsAttendee(undefined, line);

    expect(attendee.email).toBe("urn:uuid:123");
    expect(attendee.member).toEqual(["list@example.com"]);
    expect(attendee.delegatedFrom).toEqual(["boss@example.com"]);
  });
});
