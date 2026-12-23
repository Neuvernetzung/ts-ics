import { foldLine, formatLines } from "./formatLines";
import { generateIcsLine } from "./addLine";
import { generateIcsCalendar } from "../components/calendar";
import { icsTestData } from "../../../../tests/utils";

const utf8Length = (text: string) =>
  [...text].reduce((length, char) => {
    const codePoint = char.codePointAt(0) ?? 0;
    if (codePoint <= 0x7f) return length + 1;
    if (codePoint <= 0x7ff) return length + 2;
    if (codePoint <= 0xffff) return length + 3;
    return length + 4;
  }, 0);

it("Correcly break lines longer than the max line length", async () => {
  const unformatted = `ORGANIZER;CN=JohnSmith;DIR="ldap://example.com:6666/o=DC%20Associates,c=US???(cn=John%20Smith)":mailto:jsmith@example.com`;

  const formatted = icsTestData([
    `ORGANIZER;CN=JohnSmith;DIR="ldap://example.com:6666/o=DC%20Associates,c=US?`,
    ` ??(cn=John%20Smith)":mailto:jsmith@example.com`,
  ]);

  expect(formatLines(unformatted)).toEqual(formatted);
});

it("Correctly handle LF line breaks", async () => {
  const unformatted =
    "DESCRIPTION:Dear Mr. Admin,\n\nWe would like to use the appointment to discuss the information regarding the administration of travel documents for the trip to Norway for [Travel Company].\n\n\n\nBest regards,\n\nTest User";

  const formatted = icsTestData([
    "DESCRIPTION:Dear Mr. Admin,\n\nWe would like to use the appointment to disc",
    " uss the information regarding the administration of travel documents for t",
    " he trip to Norway for [Travel Company].\n\n\n\nBest regards,\n\nTest User",
  ]);

  expect(formatLines(unformatted)).toEqual(formatted);
});

it("Correctly handles escaped newlines in description - gh#183", async () => {
  const unformatted = "DESCRIPTION:Test\n\\nb";

  const formatted = icsTestData(["DESCRIPTION:Test\n\\nb"]);

  expect(formatLines(unformatted)).toStrictEqual(formatted);
});

it.each(["a".repeat(75), `${"a".repeat(73)}é`, `${"a".repeat(71)}🎾`])(
  "Leaves a line of exactly 75 bytes unchanged",
  (line) => {
    expect(formatLines(line)).toEqual(line);
  }
);

it("Reserves two bytes for a raw line feed when folding", () => {
  const line = `${"a".repeat(74)}\nb`;

  expect(formatLines(line)).toEqual(`${"a".repeat(74)}\r\n \nb`);
});

it("Preserves empty lines and a trailing line break", () => {
  expect(formatLines("\r\nSUMMARY:short\r\n\r\n")).toEqual(
    "\r\nSUMMARY:short\r\n\r\n"
  );
});

describe("foldLine gh#281", () => {
  // The character-by-character implementation foldLine replaced.
  const referenceFoldLine = (line: string) => {
    const lines: string[] = [];
    let currentLine = "";
    let currentLength = 0;

    for (const char of line) {
      const codeUnit = char.charCodeAt(0);
      const charLength =
        char === "\n"
          ? 2
          : char.length === 2
          ? 4
          : codeUnit <= 0x7f
          ? 1
          : codeUnit <= 0x7ff
          ? 2
          : 3;

      if (currentLength + charLength > 75) {
        lines.push(currentLine);
        currentLine = " ";
        currentLength = 1;
      }
      currentLine += char;
      currentLength += charLength;
    }
    lines.push(currentLine);

    return lines.join("\r\n");
  };

  const byteLength = utf8Length;

  it.each([
    ["empty", ""],
    ["short multi-byte", "🎾".repeat(12)],
    ["25 three-byte characters", "€".repeat(25)],
    ["75 ASCII characters", "a".repeat(75)],
  ])("Leaves a %s line unchanged", (_, line) => {
    expect(foldLine(line)).toBe(line);
  });

  it("Folds a 76 character ASCII line", () => {
    expect(foldLine("a".repeat(76))).toBe(`${"a".repeat(75)}\r\n a`);
  });

  it("Folds 26 three-byte characters at the octet limit", () => {
    expect(foldLine("€".repeat(26))).toBe(`${"€".repeat(25)}\r\n €`);
  });

  it("Never splits a surrogate pair at the fold", () => {
    const line = `${"a".repeat(72)}🎾b`;

    expect(foldLine(line)).toBe(`${"a".repeat(72)}\r\n 🎾b`);
  });

  it("Keeps every folded line within 75 octets", () => {
    const line = `SUMMARY:${"aé€🎾".repeat(50)}`;

    const folded = foldLine(line).split("\r\n");

    expect(folded.length).toBeGreaterThan(1);
    folded.forEach((l) => {
      expect(byteLength(l)).toBeLessThanOrEqual(75);
    });
    expect(folded.map((l, i) => (i === 0 ? l : l.slice(1))).join("")).toBe(
      line
    );
  });

  it("Matches the character-by-character fold", () => {
    const alphabet = [
      "a",
      "Z",
      ";",
      "\n",
      "é",
      "ß",
      "€",
      "✓",
      "🎾",
      "😀",
      "\ud800",
    ];
    let seed = 281;
    const random = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };

    for (let i = 0; i < 500; i++) {
      const length = Math.floor(random() * 200);
      let line = "";
      for (let j = 0; j < length; j++)
        line += alphabet[Math.floor(random() * alphabet.length)];

      expect(foldLine(line)).toBe(referenceFoldLine(line));
    }
  });
});

describe("formatIcsLine gh#281", () => {
  it("Folds a long line as it is generated", () => {
    const value = "a".repeat(100);

    expect(generateIcsLine("SUMMARY", value)).toBe(
      `SUMMARY:${"a".repeat(67)}\r\n ${"a".repeat(33)}\r\n`
    );
  });

  it("Folds child components of a calendar", () => {
    const summary = "Lorem ipsum ".repeat(20);
    const calendar = generateIcsCalendar({
      version: { value: "2.0" },
      prodId: { value: "test" },
      events: [
        {
          uid: { value: "1" },
          stamp: { date: new Date("2025-01-01T00:00:00Z") },
          start: { date: new Date("2025-01-01T00:00:00Z") },
          end: { date: new Date("2025-01-01T01:00:00Z") },
          summary: { value: summary },
        },
      ],
    });

    calendar.split("\r\n").forEach((line) => {
      expect(utf8Length(line)).toBeLessThanOrEqual(75);
    });
    expect(formatLines(calendar)).toBe(calendar);
  });
});
