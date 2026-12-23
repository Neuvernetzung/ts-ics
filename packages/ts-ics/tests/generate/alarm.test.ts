import { generateIcsAlarm } from "@/lib";
import type { IcsAlarm } from "@/types";

it("Generate non standard value", () => {
  const alarm: IcsAlarm = {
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
    action: { value: "DISPLAY" },
    description: { value: "a,b;c\\d\nnext" },
    summary: { value: "x,y;z" },
  };

  const alarmString = generateIcsAlarm(alarm);

  expect(alarmString).toContain("DESCRIPTION:a\\,b\\;c\\\\d\\nnext");
  expect(alarmString).toContain("SUMMARY:x\\,y\\;z");
});
