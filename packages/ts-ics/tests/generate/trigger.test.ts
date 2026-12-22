import { generateIcsTrigger } from "@/lib/generate/values/trigger";
import { convertIcsTrigger } from "@/lib/parse/values/trigger";
import { getLine } from "@/lib/parse/utils/line";
import type { IcsTrigger } from "@/types";

const roundTrip = (trigger: IcsTrigger) => {
  const generated = generateIcsTrigger(trigger)?.trim() ?? "";
  const { line } = getLine(generated);

  return { generated, parsed: convertIcsTrigger(undefined, line) };
};

describe("Trigger round trip", () => {
  it("absolute trigger", () => {
    const date = new Date("2025-01-01T09:00:00Z");

    const { generated, parsed } = roundTrip({
      type: "absolute",
      value: { date },
    });

    expect(generated).toBe("TRIGGER;VALUE=DATE-TIME:20250101T090000Z");
    expect(parsed).toEqual({
      type: "absolute",
      value: { date, type: "DATE-TIME" },
    });
  });

  it("relative trigger without RELATED", () => {
    const trigger: IcsTrigger = {
      type: "relative",
      value: { before: true, minutes: 15 },
    };

    const { generated, parsed } = roundTrip(trigger);

    expect(generated).toBe("TRIGGER:-PT15M");
    expect(parsed).toEqual(trigger);
    expect(parsed).not.toHaveProperty("options");
  });

  it("relative trigger with RELATED", () => {
    const trigger: IcsTrigger = {
      type: "relative",
      value: { minutes: 5 },
      options: { related: "END" },
    };

    const { generated, parsed } = roundTrip(trigger);

    expect(generated).toBe("TRIGGER;RELATED=END:PT5M");
    expect(parsed).toEqual(trigger);
  });
});
