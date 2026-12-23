import { generateIcsEvent, generateIcsTodo } from "@/lib";
import { convertIcsEvent } from "@/lib/parse/components/event";
import { convertIcsTodo } from "@/lib/parse/components/todo";
import type { IcsEvent, IcsTodo } from "@/types";
import { getEventEnd } from "@/utils";
import { icsTestData } from "../utils";

// #289: SUMMARY, DTEND and DURATION of VEVENT are optional (RFC 5545 §3.6.1);
// DTSTART and DUE of VTODO are optional, DURATION needs DTSTART (RFC 5545 §3.6.2).

const stamp = { date: new Date("2025-01-01T10:00:00Z") };

describe("VEVENT without SUMMARY, DTEND and DURATION", () => {
	const event: IcsEvent = {
		uid: { value: "event-289" },
		stamp,
		start: { date: new Date("2025-01-02T09:00:00Z") },
	};

	it("generates and parses back", () => {
		const ics = generateIcsEvent(event);

		expect(ics).not.toContain("SUMMARY");
		expect(ics).not.toContain("DTEND");
		expect(ics).not.toContain("DURATION");

		const parsed = convertIcsEvent(undefined, ics);

		expect(parsed.summary).toBeUndefined();
		expect(parsed.end).toBeUndefined();
		expect(parsed.duration).toBeUndefined();
		expect(parsed.start.date).toEqual(event.start.date);
	});

	it("parses an event with only DTSTART", () => {
		const parsed = convertIcsEvent(
			undefined,
			icsTestData([
				"BEGIN:VEVENT",
				"UID:event-289",
				"DTSTAMP:20250101T100000Z",
				"DTSTART:20250102T090000Z",
				"END:VEVENT",
			]),
		);

		expect(parsed.summary).toBeUndefined();
		expect(parsed.end).toBeUndefined();
		expect(parsed.duration).toBeUndefined();
	});
});

describe("getEventEnd", () => {
	const base = { uid: { value: "event-289" }, stamp };

	it("uses DTEND", () => {
		const end = new Date("2025-01-02T11:00:00Z");
		expect(
			getEventEnd({
				...base,
				start: { date: new Date("2025-01-02T09:00:00Z") },
				end: { date: end },
			}),
		).toEqual(end);
	});

	it("adds DURATION to DTSTART", () => {
		expect(
			getEventEnd({
				...base,
				start: { date: new Date("2025-01-02T09:00:00Z") },
				duration: { hours: 2 },
			}),
		).toEqual(new Date("2025-01-02T11:00:00Z"));
	});

	it("lasts one day for a DATE start without DTEND and DURATION", () => {
		expect(
			getEventEnd({
				...base,
				start: { date: new Date("2025-01-02T00:00:00Z"), type: "DATE" },
			}),
		).toEqual(new Date("2025-01-03T00:00:00Z"));
	});

	it("ends at the start for a DATE-TIME start without DTEND and DURATION", () => {
		const start = new Date("2025-01-02T09:00:00Z");
		expect(getEventEnd({ ...base, start: { date: start } })).toEqual(start);
	});
});

describe("VTODO start, due and duration", () => {
	const base = { uid: { value: "todo-289" }, stamp };
	const start = { date: new Date("2025-01-02T09:00:00Z") };
	const due = { date: new Date("2025-01-03T09:00:00Z") };

	const todos: [string, IcsTodo][] = [
		["DTSTART only", { ...base, start }],
		["DTSTART and DUE", { ...base, start, due }],
		["DUE only", { ...base, due }],
		["DTSTART and DURATION", { ...base, start, duration: { days: 1 } }],
		["no dates", base],
	];

	it.each(todos)("roundtrips %s", (_, todo) => {
		const parsed = convertIcsTodo(undefined, generateIcsTodo(todo));

		expect(parsed.start?.date).toEqual(todo.start?.date);
		expect(parsed.due?.date).toEqual(todo.due?.date);
		expect(parsed.duration).toEqual(todo.duration);
	});
});

// Type-level checks: the forbidden combinations do not compile.
const _types = () => {
	const start = { date: new Date() };

	// @ts-expect-error DTEND and DURATION must not occur together.
	const _eventBoth: IcsEvent = { uid: { value: "" }, stamp, start, end: start, duration: { hours: 1 } };

	// @ts-expect-error DUE and DURATION must not occur together.
	const _todoBoth: IcsTodo = { uid: { value: "" }, stamp, start, due: start, duration: { hours: 1 } };

	// @ts-expect-error DURATION needs DTSTART.
	const _todoDurationOnly: IcsTodo = { uid: { value: "" }, stamp, duration: { hours: 1 } };

	return [_eventBoth, _todoBoth, _todoDurationOnly];
};
void _types;
