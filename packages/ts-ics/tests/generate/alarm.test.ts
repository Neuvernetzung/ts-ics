import { generateIcsAlarm } from "@/lib";
import type { IcsAlarm } from "@/types";

it("Generate non standard value", () => {
  const alarm: IcsAlarm = {
    action: { value: "AUDIO" },
    trigger: { type: "relative", value: { days: 2 } },
    nonStandard: { wtf: "yeah" },
  };

  const alarmString = generateIcsAlarm<{ wtf: string }>(alarm, {
    nonStandard: {
      wtf: { name: "X-WTF", generate: (v) => ({ value: v.toString() }) },
    },
  });

  expect(alarmString).toContain("X-WTF:yeah");
});

it("Escapes TEXT in DESCRIPTION and SUMMARY", () => {
  const alarm: IcsAlarm = {
    trigger: { type: "relative", value: { minutes: 15 } },
    action: { value: "EMAIL" },
    description: { value: "a,b;c\\d\nnext" },
    summary: { value: "x,y;z" },
    attendees: [{ uri: "mailto:a@example.com" }],
  };

  const alarmString = generateIcsAlarm(alarm);

  expect(alarmString).toContain("DESCRIPTION:a\\,b\\;c\\\\d\\nnext");
  expect(alarmString).toContain("SUMMARY:x\\,y\\;z");
});

it("Generates DURATION and REPEAT together", () => {
  const alarm: IcsAlarm = {
    action: { value: "DISPLAY" },
    description: { value: "Reminder" },
    trigger: { type: "relative", value: { before: true, minutes: 30 } },
    duration: { minutes: 15 },
    repeat: { value: 2 },
  };

  const alarmString = generateIcsAlarm(alarm);

  expect(alarmString).toContain("ACTION:DISPLAY");
  expect(alarmString).toContain("DURATION:PT15M");
  expect(alarmString).toContain("REPEAT:2");
});

it("Generates a custom ACTION", () => {
  const alarm: IcsAlarm = {
    action: { value: "X-POPUP" },
    trigger: { type: "relative", value: { minutes: 0 } },
  };

  expect(generateIcsAlarm(alarm)).toContain("ACTION:X-POPUP");
});

describe("IcsAlarm types follow ACTION (RFC 5545 §3.6.6)", () => {
  const trigger = { type: "relative", value: { minutes: 0 } } as const;

  it("rejects invalid combinations", () => {
    const invalid: IcsAlarm[] = [
      // @ts-expect-error ACTION is required
      { trigger },
      // @ts-expect-error DISPLAY needs DESCRIPTION
      { action: { value: "DISPLAY" }, trigger },
      // @ts-expect-error EMAIL needs SUMMARY, DESCRIPTION and an ATTENDEE
      { action: { value: "EMAIL" }, trigger, description: { value: "a" } },
      // @ts-expect-error EMAIL needs at least one ATTENDEE
      {
        action: { value: "EMAIL" },
        trigger,
        description: { value: "a" },
        summary: { value: "b" },
        attendees: [],
      },
      // @ts-expect-error AUDIO has no DESCRIPTION
      {
        action: { value: "AUDIO" },
        trigger,
        description: { value: "a" },
      },
      // @ts-expect-error AUDIO has at most one ATTACH
      {
        action: { value: "AUDIO" },
        trigger,
        attachments: [
          { type: "uri", url: "https://example.com/a.aud" },
          { type: "uri", url: "https://example.com/b.aud" },
        ],
      },
      // @ts-expect-error REPEAT needs DURATION
      { action: { value: "AUDIO" }, trigger, repeat: { value: 2 } },
      // @ts-expect-error DURATION needs REPEAT
      { action: { value: "AUDIO" }, trigger, duration: { minutes: 5 } },
    ];

    expect(invalid).toHaveLength(8);
  });
});
