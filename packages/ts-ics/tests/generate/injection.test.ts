import { generateIcsCalendar, generateIcsEvent } from "@/lib";
import { generateNonStandardValues } from "@/lib/generate/nonStandard/nonStandardValues";
import { convertIcsCalendar } from "@/lib/parse/components/calendar";
import type { IcsCalendar, IcsEvent } from "@/types";

// https://github.com/Neuvernetzung/ts-ics/issues/264

const date = new Date("2026-12-20T10:00:00Z");

const baseEvent: IcsEvent = {
  uid: { value: "1@example.com" },
  summary: { value: "Team meeting" },
  stamp: { date },
  start: { date },
  end: { date: new Date("2026-12-20T11:00:00Z") },
};

const getContentLines = (ics: string) => ics.split("\r\n");

const expectNoStrayLineBreaks = (ics: string) => {
  // Every line break must be a CRLF.
  expect(ics.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
};

describe("Property injection - gh#264", () => {
  it("does not inject properties through the attendee name (PoC)", () => {
    const calendar: IcsCalendar = {
      version: { value: "2.0" },
      prodId: { value: "-//example//example//EN" },
      events: [
        {
          ...baseEvent,
          attendees: [
            {
              name: "Alice\r\nATTENDEE;CN=Eve:mailto:eve@example.com\r\nDESCRIPTION:Injected",
              uri: "mailto:alice@example.com",
            },
          ],
        },
      ],
    };

    const ics = generateIcsCalendar(calendar);
    const lines = getContentLines(ics);

    expectNoStrayLineBreaks(ics);
    expect(lines.filter((l) => l.startsWith("ATTENDEE"))).toHaveLength(1);
    expect(lines.some((l) => l.startsWith("DESCRIPTION"))).toBe(false);

    expect(ics).toContain(
      'ATTENDEE;CN="Alice^nATTENDEE;CN=Eve:mailto:eve@example.com^nDESCRIPTION:Inj'
    );

    const parsed = convertIcsCalendar(undefined, ics);
    expect(parsed.events?.[0].attendees).toEqual([
      {
        name: "Alice\nATTENDEE;CN=Eve:mailto:eve@example.com\nDESCRIPTION:Injected",
        uri: "mailto:alice@example.com",
      },
    ]);
    expect(parsed.events?.[0].description).toBeUndefined();
  });

  it("does not inject properties through the organizer name", () => {
    const ics = generateIcsEvent({
      ...baseEvent,
      organizer: {
        name: "Bob\nATTENDEE:mailto:eve@example.com",
        uri: "mailto:bob@example.com",
      },
    });

    expectNoStrayLineBreaks(ics);
    expect(
      getContentLines(ics).filter((l) => l.startsWith("ATTENDEE"))
    ).toHaveLength(0);
  });

  it("quotes parameter values containing ';', ':' or ','", () => {
    const ics = generateIcsEvent({
      ...baseEvent,
      attendees: [
        { name: "Doe, John;ROLE=CHAIR:x", uri: "mailto:john@example.com" },
      ],
    });

    expect(ics).toContain(
      'ATTENDEE;CN="Doe, John;ROLE=CHAIR:x":mailto:john@example.com'
    );

    const parsed = convertIcsCalendar(
      undefined,
      generateIcsCalendar({
        version: { value: "2.0" },
        prodId: { value: "-//example//example//EN" },
        events: [
          {
            ...baseEvent,
            attendees: [
              { name: "Doe, John;ROLE=CHAIR:x", uri: "mailto:john@example.com" },
            ],
          },
        ],
      })
    );

    expect(parsed.events?.[0].attendees?.[0]).toEqual({
      name: "Doe, John;ROLE=CHAIR:x",
      uri: "mailto:john@example.com",
    });
  });

  it("encodes double quotes and carets in parameter values (RFC 6868)", () => {
    const ics = generateIcsEvent({
      ...baseEvent,
      attendees: [{ name: 'George "^" Herman', uri: "mailto:g@example.com" }],
    });

    expect(ics).toContain("ATTENDEE;CN=George ^'^^^' Herman:mailto:g@example.com");
  });

  it("keeps unproblematic parameter values unquoted", () => {
    const ics = generateIcsEvent({
      ...baseEvent,
      attendees: [{ name: "Alice", uri: "mailto:alice@example.com" }],
    });

    expect(ics).toContain("ATTENDEE;CN=Alice:mailto:alice@example.com");
  });

  it("does not quote the parts of an RRULE", () => {
    const ics = generateIcsEvent({
      ...baseEvent,
      recurrenceRule: {
        frequency: "WEEKLY",
        byDay: [{ day: "MO" }, { day: "TU" }],
      },
    });

    expect(ics).toContain("RRULE:FREQ=WEEKLY;BYDAY=MO,TU");
  });

  it("encodes a bare CR in text values", () => {
    const ics = generateIcsEvent({
      ...baseEvent,
      summary: { value: "Meeting\rATTENDEE;CN=Eve:mailto:eve@example.com" },
      location: { value: "Room\r\n1" },
    });

    expectNoStrayLineBreaks(ics);
    expect(ics).toContain(
      "SUMMARY:Meeting\\nATTENDEE\\;CN=Eve:mailto:eve@example.com"
    );
    expect(ics).toContain("LOCATION:Room\\n1");
    expect(
      getContentLines(ics).filter((l) => l.startsWith("ATTENDEE"))
    ).toHaveLength(0);
  });

  it("strips line breaks from non-text values", () => {
    const ics = generateIcsEvent({
      ...baseEvent,
      uid: { value: "1@example.com\r\nATTENDEE:mailto:eve@example.com" },
      attendees: [{ uri: "mailto:a@example.com\rX-INJECTED:1" }],
    });

    expectNoStrayLineBreaks(ics);
    expect(
      getContentLines(ics).filter((l) => l.startsWith("ATTENDEE:mailto:eve"))
    ).toHaveLength(0);
    expect(
      getContentLines(ics).some((l) => l.startsWith("X-INJECTED"))
    ).toBe(false);
  });
});

describe("Non-standard values - gh#264", () => {
  it("rejects invalid parameter names", () => {
    expect(() =>
      generateNonStandardValues(
        { wtf: "value" },
        {
          wtf: {
            name: "X-WTF",
            generate: (value) => ({
              value,
              options: { "X-A=1:EVIL": "x" },
            }),
          },
        }
      )
    ).toThrow(/Invalid iCalendar property or parameter name/);
  });

  it("rejects invalid property names", () => {
    expect(() =>
      generateNonStandardValues(
        { wtf: "value" },
        {
          wtf: {
            name: "X-WTF;CN=Eve",
            generate: (value) => ({ value }),
          },
        }
      )
    ).toThrow(/Invalid iCalendar property or parameter name/);

    expect(() =>
      generateNonStandardValues({ "wtf:evil": "value" })
    ).toThrow(/Invalid iCalendar property or parameter name/);
  });

  it("escapes hostile parameter values", () => {
    const result = generateNonStandardValues(
      { wtf: "value" },
      {
        wtf: {
          name: "X-WTF",
          generate: (value) => ({
            value,
            options: { "X-PARAM": 'a"b;c\r\nX-INJECTED:1\u0007' },
          }),
        },
      }
    );

    expectNoStrayLineBreaks(result);
    expect(result).toBe("X-WTF;X-PARAM=\"a^'b;c^nX-INJECTED:1\":value\r\n");
  });

  it("strips line breaks from default non-standard values", () => {
    const result = generateNonStandardValues({
      wtf: "value\r\nATTENDEE:mailto:eve@example.com",
    });

    expectNoStrayLineBreaks(result);
    expect(result).toBe("X-WTF:valueATTENDEE:mailto:eve@example.com\r\n");
  });
});
