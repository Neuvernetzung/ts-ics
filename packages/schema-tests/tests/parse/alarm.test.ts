import { schemaPackageNames } from "../../src/schemas";
import { icsTestData } from "../../../ts-ics/tests/utils";
import { VALARM_OBJECT_KEYS } from "ts-ics";

describe("Tests if all values from IcsAlarm are parsed from schema package", () => {
  schemaPackageNames.forEach((name) => {
    const alarmString = icsTestData([
      "BEGIN:VALARM",
      "SUMMARY:Some alarm.",
      "DESCRIPTION:This is some test alarm.",
      "TRIGGER;VALUE=DATE-TIME:19970317T133000Z",
      "REPEAT:4",
      "DURATION:PT15M",
      "ACTION:EMAIL",
      "ATTACH;FMTTYPE=audio/basic:ftp://example.com/pub/sounds/bell-01.aud",
      `ATTENDEE;MEMBER="mailto:DEV-GROUP@example.com":mailto:joecool@example.com`,
      "END:VALARM",
    ]);

    it(name, async () => {
      const schemaPackage = await import(name);

      const alarm = schemaPackage.parseIcsAlarm(alarmString);

      VALARM_OBJECT_KEYS.forEach((alarmKey) => {
        if (!alarm[alarmKey])
          throw new Error(
            `The alarm does not contain the value "${alarmKey}".`
          );
      });
    });
  });
});

describe("Tests if alarms are validated by ACTION (RFC 5545 §3.6.6)", () => {
  const alarm = (...lines: string[]) =>
    icsTestData(["BEGIN:VALARM", "TRIGGER:-PT15M", ...lines, "END:VALARM"]);

  const valid = {
    AUDIO: alarm("ACTION:AUDIO"),
    "AUDIO with one ATTACH": alarm(
      "ACTION:AUDIO",
      "ATTACH:ftp://example.com/pub/sounds/bell-01.aud"
    ),
    DISPLAY: alarm("ACTION:DISPLAY", "DESCRIPTION:Reminder"),
    "DISPLAY with DURATION and REPEAT": alarm(
      "ACTION:DISPLAY",
      "DESCRIPTION:Reminder",
      "DURATION:PT5M",
      "REPEAT:2"
    ),
    EMAIL: alarm(
      "ACTION:EMAIL",
      "SUMMARY:Subject",
      "DESCRIPTION:Body",
      "ATTENDEE:mailto:a@example.com"
    ),
    NONE: alarm("ACTION:NONE"),
    "x-name": alarm("ACTION:X-POPUP", "DESCRIPTION:Reminder"),
  };

  const invalid = {
    "without ACTION": alarm("DESCRIPTION:Reminder"),
    "AUDIO with two ATTACH": alarm(
      "ACTION:AUDIO",
      "ATTACH:ftp://example.com/a.aud",
      "ATTACH:ftp://example.com/b.aud"
    ),
    "AUDIO with DESCRIPTION": alarm("ACTION:AUDIO", "DESCRIPTION:Reminder"),
    "DISPLAY without DESCRIPTION": alarm("ACTION:DISPLAY"),
    "EMAIL without ATTENDEE": alarm(
      "ACTION:EMAIL",
      "SUMMARY:Subject",
      "DESCRIPTION:Body"
    ),
    "EMAIL without SUMMARY": alarm(
      "ACTION:EMAIL",
      "DESCRIPTION:Body",
      "ATTENDEE:mailto:a@example.com"
    ),
    "REPEAT without DURATION": alarm("ACTION:AUDIO", "REPEAT:2"),
    "DURATION without REPEAT": alarm("ACTION:AUDIO", "DURATION:PT5M"),
    "an unregistered iana-token": alarm("ACTION:FOO"),
  };

  schemaPackageNames.forEach((name) => {
    describe(name, () => {
      it.each(Object.entries(valid))("accepts %s", async (_, alarmString) => {
        const schemaPackage = await import(name);
        expect(() => schemaPackage.parseIcsAlarm(alarmString)).not.toThrow();
      });

      it.each(Object.entries(invalid))("rejects %s", async (_, alarmString) => {
        const schemaPackage = await import(name);
        expect(() => schemaPackage.parseIcsAlarm(alarmString)).toThrow();
      });
    });
  });
});
