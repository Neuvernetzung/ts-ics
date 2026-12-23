import { convertIcsTimezoneProp, generateIcsTimezoneProp } from "@/lib";
import type { IcsTimezoneProp } from "@/types";

it("Generate non standard value", () => {
  const date = new Date(2025, 13, 2);

  const timezoneProp: IcsTimezoneProp = {
    nonStandard: { wtf: "yeah" },
    type: "STANDARD",
    offsetFrom: { value: "-0500" },
    offsetTo: { value: "-0400" },
    start: { value: date },
  };

  const timezonePropString = generateIcsTimezoneProp<{ wtf: string }>(
    timezoneProp,
    {
      nonStandard: {
        wtf: { name: "X-WTF", generate: (v) => ({ value: v.toString() }) },
      },
    }
  );

  expect(timezonePropString).toContain("X-WTF:yeah");
});

it("Generate DTSTART - MUST be specified as a date with a local time value - gh#232", () => {
  const date = new Date("2025-10-01T12:00:00-05:00");

  const timezoneProp: IcsTimezoneProp = {
    type: "STANDARD",
    offsetFrom: { value: "-0500" },
    offsetTo: { value: "-0400" },
    start: { value: date },
  };

  const timezonePropString = generateIcsTimezoneProp(timezoneProp);

  expect(timezonePropString).toContain("DTSTART:20251001T120000");
});

it("Generate DTSTART with TZOFFSETFROM and round trip - gh#278", () => {
  const timezoneProp: IcsTimezoneProp = {
    type: "DAYLIGHT",
    offsetFrom: { value: "+0100" },
    offsetTo: { value: "+0200" },
    start: { value: new Date("1970-03-29T01:00:00Z") },
  };

  const timezonePropString = generateIcsTimezoneProp(timezoneProp);

  expect(timezonePropString).toContain("DTSTART:19700329T020000");
  expect(
    convertIcsTimezoneProp(undefined, timezonePropString).start
  ).toStrictEqual(timezoneProp.start);
});
