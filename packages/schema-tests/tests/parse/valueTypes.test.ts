import { schemaPackageNames } from "../../src/schemas";
import { icsTestData } from "../../../ts-ics/tests/utils";

// #291: GEO, PRIORITY, extensible enums and attendee parameters.

const event = (...lines: string[]) =>
  icsTestData([
    "BEGIN:VEVENT",
    "UID:abc@example.com",
    "DTSTAMP:20250101T090000Z",
    "DTSTART:20250101T100000Z",
    ...lines,
    "END:VEVENT",
  ]);

const valid = {
  GEO: event("GEO:37.386013;-122.082932"),
  "GEO at the bounds": event("GEO:-90;180"),
  "PRIORITY 0": event("PRIORITY:0"),
  "PRIORITY 9": event("PRIORITY:9"),
  "an x-name CLASS": event("CLASS:X-INTERNAL"),
  "an iana-token CLASS": event("CLASS:SECRET"),
  "other ROLE, PARTSTAT and CUTYPE": event(
    "ATTENDEE;ROLE=X-OBSERVER;PARTSTAT=X-MAYBE;CUTYPE=X-VEHICLE:mailto:a@example.com"
  ),
  "LANGUAGE on ATTENDEE and ORGANIZER": event(
    "ORGANIZER;LANGUAGE=de:mailto:jane@example.com",
    "ATTENDEE;LANGUAGE=en:mailto:john@example.com"
  ),
};

const invalid = {
  "a latitude above 90": event("GEO:91;0"),
  "a longitude below -180": event("GEO:0;-181"),
  "a GEO without longitude": event("GEO:37.386013"),
  "a GEO that is not a FLOAT": event("GEO:north;east"),
  "PRIORITY 10": event("PRIORITY:10"),
  "PRIORITY -1": event("PRIORITY:-1"),
  "a PRIORITY that is not an INTEGER": event("PRIORITY:high"),
};

describe("Tests if value types are validated (RFC 5545 §3.8.1.3, §3.8.1.6, §3.8.1.9)", () => {
  schemaPackageNames.forEach((name) => {
    describe(name, () => {
      it.each(Object.entries(valid))("accepts %s", async (_, eventString) => {
        const schemaPackage = await import(name);
        expect(() => schemaPackage.parseIcsEvent(eventString)).not.toThrow();
      });

      it.each(Object.entries(invalid))("rejects %s", async (_, eventString) => {
        const schemaPackage = await import(name);
        expect(() => schemaPackage.parseIcsEvent(eventString)).toThrow();
      });

      it("parses GEO and PRIORITY as numbers", async () => {
        const schemaPackage = await import(name);
        const parsed = schemaPackage.parseIcsEvent(
          event("GEO:37.386013;-122.082932", "PRIORITY:1")
        );
        expect(parsed.geo.value).toEqual({ lat: 37.386013, lon: -122.082932 });
        expect(parsed.priority.value).toBe(1);
      });
    });
  });
});
