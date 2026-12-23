import * as z from "zod";
import { generateIcsTodo } from "@/lib";
import { convertIcsTodo } from "@/lib/parse/components/todo";
import type { IcsTodo } from "@/types";
import { icsTestData } from "../utils";

it("Test Ics Todo Parse", async () => {
	const todo = icsTestData([
		"BEGIN:VTODO",
		"UID:19970901T130000Z-123401@example.com",
		"DTSTAMP:19970901T130000Z",
		"DUE:19970903T190000Z",
		"RECURRENCE-ID:19970903T163000Z",
		"SUMMARY:Annual Employee Review",
		"CLASS:PRIVATE",
		"CATEGORIES:BUSINESS,HUMAN RESOURCES",
		"END:VTODO",
	]);
	expect(() => convertIcsTodo(undefined, todo)).not.toThrow();
});

it("Test Ics Todo Parse", async () => {
	const todo = icsTestData([
		"BEGIN:VTODO",
		"UID:19970901T130000Z-123402@example.com",
		"DTSTAMP:19970901T130000Z",
		"DUE:19970402T010000Z",
		"SUMMARY:Laurel is in sensitivity awareness class.",
		"CLASS:PUBLIC",
		"CATEGORIES:BUSINESS,HUMAN RESOURCES",
		"END:VTODO",
	]);
	expect(() => convertIcsTodo(undefined, todo)).not.toThrow();
});

it("Test Ics Todo Parse", async () => {
	const todo = icsTestData([
		"BEGIN:VTODO",
		"UID:19970901T130000Z-123403@example.com",
		"DTSTAMP:19970901T130000Z",
		"DTSTART;VALUE=DATE:19971102",
		"DURATION:P1D",
		"SUMMARY:Our Blissful Anniversary",
		"CLASS:CONFIDENTIAL",
		"CATEGORIES:ANNIVERSARY,PERSONAL,SPECIAL OCCASION",
		"RRULE:FREQ=YEARLY",
		"END:VTODO",
	]);
	expect(() => convertIcsTodo(undefined, todo)).not.toThrow();
});

it("Test Ics Todo Parse", async () => {
	const todo = icsTestData([
		"BEGIN:VTODO",
		"UID:20070423T123432Z-541111@example.com",
		"DTSTAMP:20070423T123432Z",
		"DUE;VALUE=DATE:20070709",
		"SUMMARY:Festival International de Jazz de Montreal",
		"END:VTODO",
	]);

	expect(() => convertIcsTodo(undefined, todo)).not.toThrow();
});

it("Test Ics Todo Parse - recurrenceId gh#140", async () => {
	const todo = icsTestData([
		"BEGIN:VTODO",
		"UID:20070423T123432Z-541111@example.com",
		"DTSTAMP:20070423T123432Z",
		"DUE;VALUE=DATE:20070709",
		"SUMMARY:Festival International de Jazz de Montreal",
		"RECURRENCE-ID:19970903T163000Z",
		"END:VTODO",
	]);

	expect(() => convertIcsTodo(undefined, todo)).not.toThrow();
});

it("Expect 'formatLines' to handle multiple line breaks correctly", async () => {
	const todo: IcsTodo = {
		stamp: { date: new Date("2024-08-23T22:00:00Z") },
		summary: { value: "Holiday" },
		uid: { value: "123" },
		description: {
			value:
				"Dear Mr. Admin,\n\nWe would like to use the appointment to discuss the information regarding the administration of travel documents for the trip to Norway for [Travel Company].\n\n\n\nBest regards,\n\nTest User",
		},
		due: { date: new Date("2024-09-06T21:00:00Z") },
	};

	const generatedTodo = generateIcsTodo(todo);

	expect(() => convertIcsTodo(undefined, generatedTodo)).not.toThrow();

	const parsed = convertIcsTodo(undefined, generatedTodo);

	expect(parsed.description).toEqual(todo.description);
});

it("Test non standard value", async () => {
	const nonStandardValue = "yeah";

	const todoString = icsTestData([
		"BEGIN:VTODO",
		"UID:19970901T130000Z-123401@example.com",
		"DTSTAMP:19970901T130000Z",
		"DUE:19970903T190000Z",
		"SUMMARY:Annual Employee Review",
		"CLASS:PRIVATE",
		`X-WTF:${nonStandardValue}`,
		"CATEGORIES:BUSINESS,HUMAN RESOURCES",
		"END:VTODO",
	]);

	const todo = convertIcsTodo(undefined, todoString, {
		nonStandard: {
			wtf: {
				name: "X-WTF",
				convert: ({ line }) => line.value,
				schema: z.string(),
			},
		},
	});

	expect(todo.nonStandard?.wtf).toBe(nonStandardValue);
});

it("Test Ics Todo Parse - date-less todo gh#257", async () => {
	const todo = icsTestData([
		"BEGIN:VTODO",
		"UID:19970901T130000Z-123404@example.com",
		"DTSTAMP:19970901T130000Z",
		"SUMMARY:Todo without any dates",
		"END:VTODO",
	]);

	expect(() => convertIcsTodo(undefined, todo)).not.toThrow();

	const parsed = convertIcsTodo(undefined, todo);

	expect(parsed.summary?.value).toBe("Todo without any dates");
	expect(parsed.start).toBeUndefined();
	expect(parsed.due).toBeUndefined();
	expect(parsed.duration).toBeUndefined();
});

it("Keeps SEQUENCE:0, PRIORITY:0 and PERCENT-COMPLETE:0 (#267)", () => {
	const todo = icsTestData([
		"BEGIN:VTODO",
		"UID:falsy-todo@example.com",
		"DTSTAMP:19970901T130000Z",
		"SEQUENCE:0",
		"PRIORITY:0",
		"PERCENT-COMPLETE:0",
		"END:VTODO",
	]);

	const parsed = convertIcsTodo(undefined, todo);
	expect(parsed.sequence?.value).toBe(0);
	expect(parsed.priority?.value).toBe("0");
	expect(parsed.percentComplete?.value).toBe(0);

	const generated = generateIcsTodo(parsed);
	expect(generated).toContain("SEQUENCE:0\r\n");
	expect(generated).toContain("PRIORITY:0\r\n");
	expect(generated).toContain("PERCENT-COMPLETE:0\r\n");

	const reparsed = convertIcsTodo(undefined, generated);
	expect(reparsed.sequence?.value).toBe(0);
	expect(reparsed.priority?.value).toBe("0");
	expect(reparsed.percentComplete?.value).toBe(0);
});

it("Test Ics Todo Parse - parse nested Alarm gh#276", async () => {
	const todo = icsTestData([
		"BEGIN:VTODO",
		"UID:19970901T130000Z-123404@example.com",
		"DTSTAMP:19970901T130000Z",
		"DUE:19970903T190000Z",
		"SUMMARY:Submit Income Taxes",
		"BEGIN:VALARM",
		"TRIGGER;VALUE=DATE-TIME:19970317T133000Z",
		"REPEAT:4",
		"DURATION:PT15M",
		"ACTION:AUDIO",
		"ATTACH;FMTTYPE=audio/basic:ftp://example.com/pub/sounds/bell-01.aud",
		"END:VALARM",
		"BEGIN:VALARM",
		"TRIGGER:-PT1H",
		"ACTION:DISPLAY",
		"DESCRIPTION:Taxes due soon",
		"END:VALARM",
		"END:VTODO",
	]);

	const parsed = convertIcsTodo(undefined, todo);
	expect(parsed.alarms?.length).toEqual(2);
	expect(parsed.alarms?.[0].action?.value).toEqual("AUDIO");
	expect(parsed.alarms?.[1].description?.value).toEqual("Taxes due soon");
	expect(parsed.summary?.value).toEqual("Submit Income Taxes");
});
