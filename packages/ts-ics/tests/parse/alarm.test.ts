import * as z from "zod";
import { generateIcsAlarm } from "@/lib";
import { convertIcsAlarm } from "@/lib/parse/components/alarm";
import { isIcsAlarmAction } from "@/utils";
import { icsTestData } from "../utils";

it("Test Ics Alarm Parse", async () => {
	const alarm = icsTestData([
		"BEGIN:VALARM",
		"TRIGGER;VALUE=DATE-TIME:19970317T133000Z",
		"REPEAT:4",
		"DURATION:PT15M",
		"ACTION:AUDIO",
		"ATTACH;FMTTYPE=audio/basic:ftp://example.com/pub/sounds/bell-01.aud",
		"END:VALARM",
	]);
	expect(() => convertIcsAlarm(undefined, alarm)).not.toThrow();
});

it("Test Ics Alarm Parse", async () => {
	const alarm = icsTestData([
		"BEGIN:VALARM",
		"TRIGGER:-PT30M",
		"REPEAT:2",
		"DURATION:PT15M",
		"ACTION:DISPLAY",
		"DESCRIPTION:Breakfast meeting with executive\n",
		"  team at 8:30 AM EST.",
		"END:VALARM",
	]);
	expect(() => convertIcsAlarm(undefined, alarm)).not.toThrow();
});

it("Test Ics Alarm Parse", async () => {
	const alarm = icsTestData([
		"BEGIN:VALARM",
		"TRIGGER;RELATED=END:-P2D",
		"ACTION:EMAIL",
		"ATTENDEE:mailto:john_doe@example.com",
		"SUMMARY:*** REMINDER: SEND AGENDA FOR WEEKLY STAFF MEETING ***",
		"DESCRIPTION:A draft agenda needs to be sent out to the attendees to the we",
		"  ekly managers meeting (MGR-LIST). Attached is a pointer the document templ",
		"  ate for the agenda file.",
		"ATTACH;FMTTYPE=application/msword:http://example.com/templates/agenda.doc",
		"END:VALARM",
	]);
	expect(() => convertIcsAlarm(undefined, alarm)).not.toThrow();
});

it("Test non standard value", async () => {
	const nonStandardValue = "yeah";

	const alarmString = icsTestData([
		"BEGIN:VALARM",
		"TRIGGER;VALUE=DATE-TIME:19970317T133000Z",
		"REPEAT:4",
		"DURATION:PT15M",
		"ACTION:AUDIO",
		`X-WTF:${nonStandardValue}`,
		"ATTACH;FMTTYPE=audio/basic:ftp://example.com/pub/sounds/bell-01.aud",
		"END:VALARM",
	]);

	const alarm = convertIcsAlarm(undefined, alarmString, {
		nonStandard: {
			wtf: {
				name: "X-WTF",
				convert: ({ line }) => line.value,
				schema: z.string(),
			},
		},
	});

	expect(alarm.nonStandard?.wtf).toBe(nonStandardValue);
});

it("Keeps REPEAT:0 (#267)", () => {
	const alarm = icsTestData([
		"BEGIN:VALARM",
		"ACTION:DISPLAY",
		"DESCRIPTION:Reminder",
		"TRIGGER:-PT15M",
		"REPEAT:0",
		"END:VALARM",
	]);

	const parsed = convertIcsAlarm(undefined, alarm);
	expect(parsed.repeat?.value).toBe(0);

	const generated = generateIcsAlarm(parsed);
	expect(generated).toContain("REPEAT:0\r\n");
	expect(convertIcsAlarm(undefined, generated).repeat?.value).toBe(0);
});

it("Unescapes TEXT in DESCRIPTION and SUMMARY", async () => {
	const alarmString = icsTestData([
		"BEGIN:VALARM",
		"TRIGGER:-PT15M",
		"ACTION:DISPLAY",
		"DESCRIPTION:a\\,b\\;c\\\\d\\nnext",
		"SUMMARY:x\\,y\\;z",
		"END:VALARM",
	]);

	const alarm = convertIcsAlarm(undefined, alarmString);

	expect(alarm.description?.value).toBe("a,b;c\\d\nnext");
	expect(alarm.summary?.value).toBe("x,y;z");
});

describe("ACTION (RFC 5545 §3.8.6.1)", () => {
	const parseAction = (action: string) =>
		convertIcsAlarm(
			undefined,
			icsTestData([
				"BEGIN:VALARM",
				"TRIGGER:-PT15M",
				`ACTION:${action}`,
				"DESCRIPTION:Reminder",
				"END:VALARM",
			]),
		);

	it("is upper-cased, as its values are case-insensitive", () => {
		expect(parseAction("display").action.value).toBe("DISPLAY");
		expect(parseAction("x-Popup").action.value).toBe("X-POPUP");
	});

	it("narrows alarms with isIcsAlarmAction", () => {
		const display = parseAction("DISPLAY");
		const custom = parseAction("X-POPUP");

		expect(isIcsAlarmAction(display, "DISPLAY")).toBe(true);
		expect(isIcsAlarmAction(display, "EMAIL")).toBe(false);
		expect(isIcsAlarmAction(display, "CUSTOM")).toBe(false);
		expect(isIcsAlarmAction(custom, "CUSTOM")).toBe(true);
		expect(isIcsAlarmAction(custom, "AUDIO")).toBe(false);

		if (isIcsAlarmAction(display, "DISPLAY")) {
			const description: string = display.description.value;
			expect(description).toBe("Reminder");
		}
	});
});
