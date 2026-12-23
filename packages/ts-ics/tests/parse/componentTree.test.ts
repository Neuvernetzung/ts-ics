import { convertIcsCalendar } from "@/lib/parse/components/calendar";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsTimezone } from "@/lib/parse/components/timezone";
import { parseIcsComponentTree } from "@/lib/parse/utils/componentTree";
import { icsTestData } from "../utils";

// RFC 5545 3.1, 3.4, 3.6: lines are unfolded once and the components are built with a BEGIN/END stack. #283

const event = (lines: string[] = []) => [
  "BEGIN:VEVENT",
  "UID:a",
  "DTSTAMP:20250101T090000Z",
  "DTSTART:20250101T100000Z",
  "SUMMARY:Event",
  ...lines,
  "END:VEVENT",
];

const calendar = (lines: string[]) =>
  icsTestData([
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Test//EN",
    ...lines,
    "END:VCALENDAR",
  ]);

describe("parseIcsComponentTree", () => {
  it("Builds nested components with unfolded properties and line numbers", () => {
    const root = parseIcsComponentTree(
      calendar([
        "BEGIN:VEVENT",
        "SUMMARY:Hal",
        " lo",
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        "END:VALARM",
        "END:VEVENT",
      ])
    );

    expect(root.name).toBe("");
    expect(root.properties).toEqual([]);
    expect(root.components).toHaveLength(1);

    const [vcalendar] = root.components;
    expect(vcalendar.name).toBe("VCALENDAR");
    expect(vcalendar.lineNumber).toBe(1);
    expect(vcalendar.properties.map(({ property }) => property)).toEqual([
      "VERSION",
      "PRODID",
    ]);

    const [vevent] = vcalendar.components;
    expect(vevent.name).toBe("VEVENT");
    expect(vevent.lineNumber).toBe(4);
    expect(vevent.properties).toEqual([
      { property: "SUMMARY", line: { value: "Hallo" }, lineNumber: 5 },
    ]);

    expect(vevent.components.map(({ name }) => name)).toEqual(["VALARM"]);
    expect(vevent.components[0].lineNumber).toBe(7);
  });

  it("Treats component names as case-insensitive", () => {
    const root = parseIcsComponentTree(
      icsTestData(["begin:vcalendar", "Begin:VEvent", "end:VEVENT", "END:Vcalendar"])
    );

    expect(root.components[0].name).toBe("VCALENDAR");
    expect(root.components[0].components[0].name).toBe("VEVENT");
  });

  it("Keeps unknown IANA and X- components in the tree", () => {
    const root = parseIcsComponentTree(
      calendar([
        "BEGIN:X-COMPONENT",
        "X-VALUE:1",
        "BEGIN:FUTURE-COMPONENT",
        "SUMMARY:Nested",
        "END:FUTURE-COMPONENT",
        "END:X-COMPONENT",
      ])
    );

    const [xComponent] = root.components[0].components;
    expect(xComponent.name).toBe("X-COMPONENT");
    expect(xComponent.properties[0].property).toBe("X-VALUE");
    expect(xComponent.components[0].name).toBe("FUTURE-COMPONENT");
    expect(xComponent.components[0].properties[0].line.value).toBe("Nested");
  });

  it.each([
    [
      "END without BEGIN",
      ["BEGIN:VCALENDAR", "END:VCALENDAR", "END:VEVENT"],
      'Unexpected "END:VEVENT" at line 3: no component is open',
    ],
    [
      "mismatched END",
      ["BEGIN:VCALENDAR", "BEGIN:VEVENT", "END:VCALENDAR"],
      'Unexpected "END:VCALENDAR" at line 3: expected "END:VEVENT" for "BEGIN:VEVENT" at line 2',
    ],
    [
      "missing END",
      ["BEGIN:VCALENDAR", "BEGIN:VEVENT", "END:VEVENT"],
      'Missing "END:VCALENDAR" for "BEGIN:VCALENDAR" at line 1',
    ],
    [
      "BEGIN without name",
      ["BEGIN:VCALENDAR", "BEGIN:", "END:VCALENDAR"],
      'Missing component name in "BEGIN" at line 2',
    ],
  ])("Throws a clear error for %s", (_, lines, message) => {
    expect(() => parseIcsComponentTree(icsTestData(lines))).toThrow(message);
  });
});

describe("Converters on the component tree", () => {
  it("Does not mix properties of unknown nested components into the parent", () => {
    const parsed = convertIcsCalendar(
      undefined,
      calendar(
        event([
          "BEGIN:X-ATTACHMENT",
          "SUMMARY:Not the event",
          "BEGIN:VALARM",
          "ACTION:DISPLAY",
          "TRIGGER:-PT5M",
          "END:VALARM",
          "END:X-ATTACHMENT",
        ])
      )
    );

    expect(parsed.events).toHaveLength(1);
    expect(parsed.events?.[0].summary?.value).toBe("Event");
    // A VALARM inside an unknown component is not an alarm of the event.
    expect(parsed.events?.[0].alarms).toBeUndefined();
  });

  it("Parses lower-case component delimiters", () => {
    const parsed = convertIcsCalendar(
      undefined,
      icsTestData([
        "begin:vcalendar",
        "VERSION:2.0",
        "PRODID:-//Test//EN",
        "begin:vevent",
        "UID:a",
        "DTSTAMP:20250101T090000Z",
        "DTSTART:20250101T100000Z",
        "SUMMARY:Event",
        "begin:valarm",
        "ACTION:DISPLAY",
        "TRIGGER:-PT5M",
        "end:valarm",
        "end:vevent",
        "end:vcalendar",
      ])
    );

    expect(parsed.events?.[0].summary?.value).toBe("Event");
    expect(parsed.events?.[0].alarms).toHaveLength(1);
  });

  it("Accepts an already parsed component node", () => {
    const root = parseIcsComponentTree(icsTestData(event()));

    expect(convertIcsEvent(undefined, root.components[0]).summary?.value).toBe(
      "Event"
    );
  });

  it("Keeps STANDARD and DAYLIGHT in document order", () => {
    const timezone = convertIcsTimezone(
      undefined,
      icsTestData([
        "BEGIN:VTIMEZONE",
        "TZID:Europe/Berlin",
        "BEGIN:STANDARD",
        "DTSTART:19701025T030000",
        "TZOFFSETFROM:+0200",
        "TZOFFSETTO:+0100",
        "END:STANDARD",
        "BEGIN:DAYLIGHT",
        "DTSTART:19700329T020000",
        "TZOFFSETFROM:+0100",
        "TZOFFSETTO:+0200",
        "END:DAYLIGHT",
        "END:VTIMEZONE",
      ])
    );

    expect(timezone.props.map(({ type }) => type)).toEqual([
      "STANDARD",
      "DAYLIGHT",
    ]);
  });

  it("Throws for an unbalanced calendar", () => {
    expect(() =>
      convertIcsCalendar(undefined, calendar(["BEGIN:VEVENT", "UID:a"]))
    ).toThrow('Unexpected "END:VCALENDAR" at line 6');
  });
});
