import { convertIcsRecurrenceRule } from "@/lib";

import { getLocalDateFromUtc, getUtcDateFromLocal } from "../timezone";
import { extendByRecurrenceRule } from ".";

const getRule = (value: string) =>
  convertIcsRecurrenceRule(undefined, { value });

/** `on("1997-09", 2, 9)` are the 2nd and the 9th of September 1997. */
const on = (month: string, ...days: number[]) =>
  days.map((day) => `${month}-${String(day).padStart(2, "0")}`);

/** Every `step`-th number from `first` to `last`. */
const range = (first: number, last: number, step = 1) =>
  Array.from(
    { length: Math.floor((last - first) / step) + 1 },
    (_, i) => first + i * step
  );

// https://www.rfc-editor.org/rfc/rfc5545#section-3.8.5.3
describe("examples of RFC 5545 §3.8.5.3", () => {
  const timezone = "America/New_York";

  const run = (value: string, localStart: string, end = "2010-01-01") => {
    const date = getUtcDateFromLocal(new Date(`${localStart}Z`), timezone);
    if (!date) throw new Error("no start");

    return extendByRecurrenceRule(getRule(value), {
      start: { date, timezone },
      end: new Date(end),
    }).map((utc) =>
      getLocalDateFromUtc(utc, timezone)?.toISOString().slice(0, 16)
    );
  };

  /** Asserts the days of a rule. "Forever" examples are compared as far as the RFC lists them. */
  const expectDays = (value: string, day: string, expected: string[]) => {
    const dates = run(value, `${day}T09:00`);
    const isForever = !/COUNT|UNTIL/.test(value);

    expect(isForever ? dates.slice(0, expected.length) : dates).toEqual(
      expected.map((date) => `${date}T09:00`)
    );
  };

  const januaries = ["1998-01", "1999-01", "2000-01"].flatMap((month) =>
    on(month, ...range(1, 31))
  );

  it.each<[string, string, string[]]>([
    ["FREQ=DAILY;COUNT=10", "1997-09-02", on("1997-09", ...range(2, 11))],
    [
      "FREQ=DAILY;UNTIL=19971224T000000Z",
      "1997-09-02",
      [
        ...on("1997-09", ...range(2, 30)),
        ...on("1997-10", ...range(1, 31)),
        ...on("1997-11", ...range(1, 30)),
        ...on("1997-12", ...range(1, 23)),
      ],
    ],
    [
      "FREQ=DAILY;INTERVAL=2",
      "1997-09-02",
      [
        ...on("1997-09", ...range(2, 30, 2)),
        ...on("1997-10", ...range(2, 30, 2)),
        ...on("1997-11", ...range(1, 29, 2)),
        ...on("1997-12", 1, 3),
      ],
    ],
    [
      "FREQ=DAILY;INTERVAL=10;COUNT=5",
      "1997-09-02",
      [...on("1997-09", 2, 12, 22), ...on("1997-10", 2, 12)],
    ],
    [
      "FREQ=YEARLY;UNTIL=20000131T140000Z;BYMONTH=1;BYDAY=SU,MO,TU,WE,TH,FR,SA",
      "1998-01-01",
      januaries,
    ],
    [
      "FREQ=DAILY;UNTIL=20000131T140000Z;BYMONTH=1",
      "1998-01-01",
      januaries,
    ],
    [
      "FREQ=WEEKLY;COUNT=10",
      "1997-09-02",
      [
        ...on("1997-09", 2, 9, 16, 23, 30),
        ...on("1997-10", 7, 14, 21, 28),
        ...on("1997-11", 4),
      ],
    ],
    [
      "FREQ=WEEKLY;UNTIL=19971224T000000Z",
      "1997-09-02",
      [
        ...on("1997-09", 2, 9, 16, 23, 30),
        ...on("1997-10", 7, 14, 21, 28),
        ...on("1997-11", 4, 11, 18, 25),
        ...on("1997-12", 2, 9, 16, 23),
      ],
    ],
    [
      "FREQ=WEEKLY;INTERVAL=2;WKST=SU",
      "1997-09-02",
      [
        ...on("1997-09", 2, 16, 30),
        ...on("1997-10", 14, 28),
        ...on("1997-11", 11, 25),
        ...on("1997-12", 9, 23),
        ...on("1998-01", 6, 20),
        ...on("1998-02", 3, 17),
      ],
    ],
    [
      "FREQ=WEEKLY;UNTIL=19971007T000000Z;WKST=SU;BYDAY=TU,TH",
      "1997-09-02",
      [...on("1997-09", 2, 4, 9, 11, 16, 18, 23, 25, 30), ...on("1997-10", 2)],
    ],
    [
      "FREQ=WEEKLY;COUNT=10;WKST=SU;BYDAY=TU,TH",
      "1997-09-02",
      [...on("1997-09", 2, 4, 9, 11, 16, 18, 23, 25, 30), ...on("1997-10", 2)],
    ],
    [
      "FREQ=WEEKLY;INTERVAL=2;UNTIL=19971224T000000Z;WKST=SU;BYDAY=MO,WE,FR",
      "1997-09-01",
      [
        ...on("1997-09", 1, 3, 5, 15, 17, 19, 29),
        ...on("1997-10", 1, 3, 13, 15, 17, 27, 29, 31),
        ...on("1997-11", 10, 12, 14, 24, 26, 28),
        ...on("1997-12", 8, 10, 12, 22),
      ],
    ],
    [
      "FREQ=WEEKLY;INTERVAL=2;COUNT=8;WKST=SU;BYDAY=TU,TH",
      "1997-09-02",
      [...on("1997-09", 2, 4, 16, 18, 30), ...on("1997-10", 2, 14, 16)],
    ],
    [
      "FREQ=MONTHLY;COUNT=10;BYDAY=1FR",
      "1997-09-05",
      [
        ...["1997-09-05", "1997-10-03", "1997-11-07", "1997-12-05"],
        ...["1998-01-02", "1998-02-06", "1998-03-06", "1998-04-03"],
        ...["1998-05-01", "1998-06-05"],
      ],
    ],
    [
      "FREQ=MONTHLY;UNTIL=19971224T000000Z;BYDAY=1FR",
      "1997-09-05",
      ["1997-09-05", "1997-10-03", "1997-11-07", "1997-12-05"],
    ],
    [
      "FREQ=MONTHLY;INTERVAL=2;COUNT=10;BYDAY=1SU,-1SU",
      "1997-09-07",
      [
        ...on("1997-09", 7, 28),
        ...on("1997-11", 2, 30),
        ...on("1998-01", 4, 25),
        ...on("1998-03", 1, 29),
        ...on("1998-05", 3, 31),
      ],
    ],
    [
      "FREQ=MONTHLY;COUNT=6;BYDAY=-2MO",
      "1997-09-22",
      [
        ...["1997-09-22", "1997-10-20", "1997-11-17", "1997-12-22"],
        ...["1998-01-19", "1998-02-16"],
      ],
    ],
    [
      "FREQ=MONTHLY;BYMONTHDAY=-3",
      "1997-09-28",
      [
        ...["1997-09-28", "1997-10-29", "1997-11-28", "1997-12-29"],
        ...["1998-01-29", "1998-02-26"],
      ],
    ],
    [
      "FREQ=MONTHLY;COUNT=10;BYMONTHDAY=2,15",
      "1997-09-02",
      ["1997-09", "1997-10", "1997-11", "1997-12", "1998-01"].flatMap((month) =>
        on(month, 2, 15)
      ),
    ],
    [
      "FREQ=MONTHLY;COUNT=10;BYMONTHDAY=1,-1",
      "1997-09-30",
      [
        ...on("1997-09", 30),
        ...on("1997-10", 1, 31),
        ...on("1997-11", 1, 30),
        ...on("1997-12", 1, 31),
        ...on("1998-01", 1, 31),
        ...on("1998-02", 1),
      ],
    ],
    [
      "FREQ=MONTHLY;INTERVAL=18;COUNT=10;BYMONTHDAY=10,11,12,13,14,15",
      "1997-09-10",
      [...on("1997-09", ...range(10, 15)), ...on("1999-03", ...range(10, 13))],
    ],
    [
      "FREQ=MONTHLY;INTERVAL=2;BYDAY=TU",
      "1997-09-02",
      [
        ...on("1997-09", 2, 9, 16, 23, 30),
        ...on("1997-11", 4, 11, 18, 25),
        ...on("1998-01", 6, 13, 20, 27),
        ...on("1998-03", 3, 10, 17, 24, 31),
      ],
    ],
    [
      "FREQ=YEARLY;COUNT=10;BYMONTH=6,7",
      "1997-06-10",
      range(1997, 2001).flatMap((year) => [`${year}-06-10`, `${year}-07-10`]),
    ],
    [
      "FREQ=YEARLY;INTERVAL=2;COUNT=10;BYMONTH=1,2,3",
      "1997-03-10",
      [
        "1997-03-10",
        ...[1999, 2001, 2003].flatMap((year) => [
          `${year}-01-10`,
          `${year}-02-10`,
          `${year}-03-10`,
        ]),
      ],
    ],
    [
      "FREQ=YEARLY;INTERVAL=3;COUNT=10;BYYEARDAY=1,100,200",
      "1997-01-01",
      [
        ...["1997-01-01", "1997-04-10", "1997-07-19"],
        ...["2000-01-01", "2000-04-09", "2000-07-18"],
        ...["2003-01-01", "2003-04-10", "2003-07-19"],
        "2006-01-01",
      ],
    ],
    [
      "FREQ=YEARLY;BYDAY=20MO",
      "1997-05-19",
      ["1997-05-19", "1998-05-18", "1999-05-17"],
    ],
    [
      "FREQ=YEARLY;BYWEEKNO=20;BYDAY=MO",
      "1997-05-12",
      ["1997-05-12", "1998-05-11", "1999-05-17"],
    ],
    [
      "FREQ=YEARLY;BYMONTH=3;BYDAY=TH",
      "1997-03-13",
      [
        ...on("1997-03", 13, 20, 27),
        ...on("1998-03", 5, 12, 19, 26),
        ...on("1999-03", 4, 11, 18, 25),
      ],
    ],
    [
      "FREQ=YEARLY;BYDAY=TH;BYMONTH=6,7,8",
      "1997-06-05",
      [
        ...on("1997-06", 5, 12, 19, 26),
        ...on("1997-07", 3, 10, 17, 24, 31),
        ...on("1997-08", 7, 14, 21, 28),
        ...on("1998-06", 4, 11, 18, 25),
        ...on("1998-07", 2, 9, 16, 23, 30),
        ...on("1998-08", 6, 13, 20, 27),
        ...on("1999-06", 3, 10, 17, 24),
        ...on("1999-07", 1, 8, 15, 22, 29),
        ...on("1999-08", 5, 12, 19, 26),
      ],
    ],
    [
      "FREQ=MONTHLY;BYDAY=FR;BYMONTHDAY=13",
      "1997-09-02",
      ["1998-02-13", "1998-03-13", "1998-11-13", "1999-08-13", "2000-10-13"],
    ],
    [
      "FREQ=MONTHLY;BYDAY=SA;BYMONTHDAY=7,8,9,10,11,12,13",
      "1997-09-13",
      [
        ...["1997-09-13", "1997-10-11", "1997-11-08", "1997-12-13"],
        ...["1998-01-10", "1998-02-07", "1998-03-07", "1998-04-11"],
        ...["1998-05-09", "1998-06-13"],
      ],
    ],
    [
      "FREQ=YEARLY;INTERVAL=4;BYMONTH=11;BYDAY=TU;BYMONTHDAY=2,3,4,5,6,7,8",
      "1996-11-05",
      ["1996-11-05", "2000-11-07", "2004-11-02"],
    ],
    [
      "FREQ=MONTHLY;COUNT=3;BYDAY=TU,WE,TH;BYSETPOS=3",
      "1997-09-04",
      ["1997-09-04", "1997-10-07", "1997-11-06"],
    ],
    [
      "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-2",
      "1997-09-29",
      [
        ...["1997-09-29", "1997-10-30", "1997-11-27", "1997-12-30"],
        ...["1998-01-29", "1998-02-26", "1998-03-30"],
      ],
    ],
    [
      "FREQ=WEEKLY;INTERVAL=2;COUNT=4;BYDAY=TU,SU;WKST=MO",
      "1997-08-05",
      on("1997-08", 5, 10, 19, 24),
    ],
    [
      "FREQ=WEEKLY;INTERVAL=2;COUNT=4;BYDAY=TU,SU;WKST=SU",
      "1997-08-05",
      on("1997-08", 5, 17, 19, 31),
    ],
    [
      "FREQ=MONTHLY;BYMONTHDAY=15,30;COUNT=5",
      "2007-01-15",
      [...on("2007-01", 15, 30), ...on("2007-02", 15), ...on("2007-03", 15, 30)],
    ],
  ])("%s from %s", expectDays);

  it.each<[string, string[]]>([
    // The RFC gives UNTIL=19970902T170000Z, which is 13:00 in New York and not the 17:00 it describes.
    ["FREQ=HOURLY;INTERVAL=3;UNTIL=19970902T210000Z", ["09:00", "12:00", "15:00"]],
    [
      "FREQ=MINUTELY;INTERVAL=15;COUNT=6",
      ["09:00", "09:15", "09:30", "09:45", "10:00", "10:15"],
    ],
    [
      "FREQ=MINUTELY;INTERVAL=90;COUNT=4",
      ["09:00", "10:30", "12:00", "13:30"],
    ],
  ])("%s", (value, expected) => {
    expect(run(value, "1997-09-02T09:00")).toEqual(
      expected.map((time) => `1997-09-02T${time}`)
    );
  });

  it.each([
    "FREQ=DAILY;BYHOUR=9,10,11,12,13,14,15,16;BYMINUTE=0,20,40",
    "FREQ=MINUTELY;INTERVAL=20;BYHOUR=9,10,11,12,13,14,15,16",
  ])("%s", (value) => {
    const expected = on("1997-09", 2, 3).flatMap((day) =>
      range(9, 16).flatMap((hour) =>
        ["00", "20", "40"].map(
          (minute) => `${day}T${String(hour).padStart(2, "0")}:${minute}`
        )
      )
    );

    expect(run(value, "1997-09-02T09:00", "1997-09-04")).toEqual(expected);
  });
});

// https://github.com/Neuvernetzung/ts-ics/issues/348
describe("extendByRecurrenceRule - gh#348", () => {
  const expectDays = (value: string, day: string, expected: string[]) => {
    const dates = extendByRecurrenceRule(getRule(value), {
      start: new Date(`${day}T09:00:00Z`),
      end: new Date("2040-01-01"),
    });

    expect(dates.map((date) => date.toISOString())).toEqual(
      expected.map((date) => `${date}T09:00:00.000Z`)
    );
  };

  describe("skips days that do not exist, without counting them", () => {
    it.each<[string, string, string[]]>([
      [
        "FREQ=MONTHLY;COUNT=5",
        "2025-01-31",
        ["2025-01-31", "2025-03-31", "2025-05-31", "2025-07-31", "2025-08-31"],
      ],
      [
        "FREQ=MONTHLY;INTERVAL=3;COUNT=3",
        "2025-01-31",
        ["2025-01-31", "2025-07-31", "2025-10-31"],
      ],
      [
        "FREQ=YEARLY;COUNT=3",
        "2024-02-29",
        ["2024-02-29", "2028-02-29", "2032-02-29"],
      ],
      [
        "FREQ=YEARLY;BYMONTH=1,2,3;COUNT=4",
        "2025-01-31",
        ["2025-01-31", "2025-03-31", "2026-01-31", "2026-03-31"],
      ],
      [
        "FREQ=YEARLY;BYMONTH=1,2;COUNT=3",
        "2024-02-29",
        ["2024-02-29", "2025-01-29", "2026-01-29"],
      ],
    ])("%s from %s", expectDays);
  });

  describe("keeps a period without the day of DTSTART if a BY* part sets the day", () => {
    it.each<[string, string, string[]]>([
      [
        "FREQ=MONTHLY;BYDAY=1MO;COUNT=3",
        "2025-01-31",
        ["2025-02-03", "2025-03-03", "2025-04-07"],
      ],
      [
        "FREQ=MONTHLY;BYMONTHDAY=-1;COUNT=3",
        "2025-01-31",
        ["2025-01-31", "2025-02-28", "2025-03-31"],
      ],
      [
        "FREQ=YEARLY;BYMONTH=2;BYDAY=-1FR;COUNT=3",
        "2024-02-29",
        ["2025-02-28", "2026-02-27", "2027-02-26"],
      ],
    ])("%s from %s", expectDays);
  });

  describe("BYWEEKNO", () => {
    it.each<[string, string, string[]]>([
      [
        "FREQ=YEARLY;BYWEEKNO=20;BYDAY=MO;COUNT=4",
        "1997-05-12",
        ["1997-05-12", "1998-05-11", "1999-05-17", "2000-05-15"],
      ],
      [
        "FREQ=YEARLY;BYWEEKNO=-1;BYDAY=MO;COUNT=3",
        "2020-01-01",
        ["2020-12-28", "2021-12-27", "2022-12-26"],
      ],
      [
        "FREQ=YEARLY;BYWEEKNO=53;BYDAY=MO;COUNT=3",
        "2020-01-01",
        ["2020-12-28", "2026-12-28", "2032-12-27"],
      ],
      // 53 and -1 are the same week in 2020.
      [
        "FREQ=YEARLY;BYWEEKNO=53,-1;BYDAY=MO;BYSETPOS=1;COUNT=2",
        "2020-01-01",
        ["2020-12-28", "2021-12-27"],
      ],
      // Week 1 starts in the calendar year before.
      [
        "FREQ=YEARLY;BYWEEKNO=1;BYDAY=TU;COUNT=3",
        "2024-12-31",
        ["2024-12-31", "2025-12-30", "2027-01-05"],
      ],
      // The last week ends in the calendar year after, also when DTSTART is in that part.
      [
        "FREQ=YEARLY;BYWEEKNO=-1;BYDAY=FR;COUNT=3",
        "2021-01-01",
        ["2021-01-01", "2021-12-31", "2022-12-30"],
      ],
      // The first week with four days that starts on a Sunday.
      [
        "FREQ=YEARLY;BYWEEKNO=1;BYDAY=SU;WKST=SU;COUNT=3",
        "2025-06-01",
        ["2026-01-04", "2027-01-03", "2028-01-02"],
      ],
      // The weekday is taken from DTSTART.
      [
        "FREQ=YEARLY;BYWEEKNO=20;COUNT=3",
        "1997-05-14",
        ["1997-05-14", "1998-05-13", "1999-05-19"],
      ],
      [
        "FREQ=YEARLY;BYWEEKNO=1;BYMONTH=1;BYDAY=TU;COUNT=2",
        "2024-12-31",
        ["2027-01-05", "2028-01-04"],
      ],
    ])("%s from %s", expectDays);
  });

  describe("BYMONTHDAY and BYYEARDAY with YEARLY", () => {
    it.each<[string, string, string[]]>([
      [
        "FREQ=YEARLY;BYMONTHDAY=1;COUNT=4",
        "2025-01-01",
        ["2025-01-01", "2025-02-01", "2025-03-01", "2025-04-01"],
      ],
      [
        "FREQ=YEARLY;BYMONTHDAY=31;COUNT=8",
        "2025-01-31",
        [
          ...["2025-01-31", "2025-03-31", "2025-05-31", "2025-07-31"],
          ...["2025-08-31", "2025-10-31", "2025-12-31", "2026-01-31"],
        ],
      ],
      [
        "FREQ=YEARLY;BYMONTH=1;BYYEARDAY=1,100;COUNT=4",
        "2025-01-01",
        ["2025-01-01", "2026-01-01", "2027-01-01", "2028-01-01"],
      ],
      [
        "FREQ=YEARLY;BYYEARDAY=1,100;BYMONTHDAY=9,10;COUNT=3",
        "2025-01-01",
        ["2025-04-10", "2026-04-10", "2027-04-10"],
      ],
      [
        "FREQ=YEARLY;BYWEEKNO=20;BYMONTHDAY=13;COUNT=3",
        "2024-01-01",
        ["2024-05-13", "2025-05-13", "2026-05-13"],
      ],
    ])("%s from %s", expectDays);
  });

  it("checks BYMONTH with WEEKLY on the days of the week", () => {
    expectDays("FREQ=WEEKLY;BYMONTH=1;BYDAY=MO,SU;COUNT=10", "2025-01-25", [
      ...on("2025-01", 26, 27),
      ...on("2026-01", 4, 5, 11, 12, 18, 19, 25, 26),
    ]);
  });

  it.each([
    "FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=30",
    "FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=30;COUNT=1",
    "FREQ=YEARLY;BYMONTH=6;BYWEEKNO=1;BYDAY=MO;COUNT=1",
    "FREQ=MONTHLY;BYMONTH=2;BYMONTHDAY=30;COUNT=1",
  ])("%s ends without an occurrence", (value) => {
    expectDays(value, "2025-01-31", []);
  });

  it("skips days that do not exist on the wall clock of the timezone", () => {
    const dates = extendByRecurrenceRule(getRule("FREQ=MONTHLY;COUNT=3"), {
      // 2025-01-31 00:30 in Berlin, still the 30th in UTC.
      start: { date: new Date("2025-01-30T23:30:00Z"), timezone: "Europe/Berlin" },
    });

    expect(dates.map((date) => date.toISOString())).toEqual([
      "2025-01-30T23:30:00.000Z",
      "2025-03-30T22:30:00.000Z",
      "2025-05-30T22:30:00.000Z",
    ]);
  });
});
