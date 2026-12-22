import { generateIcsLine } from "@/lib/generate/utils/addLine";

describe("generateIcsLine gh#273", () => {
  it("returns an empty string for undefined or null without options", () => {
    expect(generateIcsLine("DURATION", undefined)).toBe("");
    expect(generateIcsLine("DURATION", null)).toBe("");
  });

  it("returns an empty string for undefined or null with options", () => {
    expect(generateIcsLine("DTSTART", undefined, "VALUE=DATE")).toBe("");
    expect(generateIcsLine("DTSTART", null, "VALUE=DATE")).toBe("");
  });

  it("keeps falsy but defined values", () => {
    expect(generateIcsLine("SEQUENCE", 0)).toBe("SEQUENCE:0\r\n");
    expect(generateIcsLine("SUMMARY", "")).toBe("SUMMARY:\r\n");
  });
});
