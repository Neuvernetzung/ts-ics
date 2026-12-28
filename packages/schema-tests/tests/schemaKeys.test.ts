import type {
	IcsAlarm,
	IcsAttachment,
	IcsAttendee,
	IcsCalendar,
	IcsCategories,
	IcsConference,
	IcsDateObject,
	IcsDuration,
	IcsDurationProperty,
	IcsEvent,
	IcsFreeBusy,
	IcsFreeBusyTime,
	IcsFreeBusyTimeValue,
	IcsGeo,
	IcsImage,
	IcsJournal,
	IcsOrganizer,
	IcsProperty,
	IcsRecurrenceDate,
	IcsRecurrenceId,
	IcsRecurrenceRule,
	IcsRelatedTo,
	IcsRequestStatus,
	IcsRequestStatusValue,
	IcsResources,
	IcsText,
	IcsTimezone,
	IcsTimezoneName,
	IcsTimezoneProp,
	IcsTodo,
	IcsTrigger,
	IcsTriggerOptions,
	IcsUnknownComponent,
	IcsUnknownProperty,
	IcsWeekdayNumber,
	Line,
} from "ts-ics";
import { schemaPackageNames } from "../src/schemas";

// #294: a schema must have exactly the keys of its type. `z.ZodType<T, T>` only
// catches wrong value types: Zod strips keys a schema lacks, so a missing optional
// key would drop data silently, and an extra key would accept data the type has not.
// Each key list below is checked against its type by the compiler (`satisfies`
// rejects missing and extra keys) and against the schema at runtime.

/** Every key of every member of a union. */
type Keys<T> = T extends unknown ? keyof T : never;

type KeyList<T> = Record<Keys<T>, true>;

const otherParameters = { nonStandard: true, iana: true } as const;
const unknownComponentValues = { iana: true, unknownComponents: true } as const;

const property = { value: true, ...otherParameters } satisfies KeyList<
	IcsProperty<unknown>
>;

const text = {
	value: true,
	altRep: true,
	language: true,
	...otherParameters,
} satisfies KeyList<IcsText>;

const dateObject = {
	date: true,
	type: true,
	timezone: true,
	...otherParameters,
} satisfies KeyList<IcsDateObject>;

const duration = {
	before: true,
	weeks: true,
	days: true,
	hours: true,
	minutes: true,
	seconds: true,
} satisfies KeyList<IcsDuration>;

const durationProperty = {
	...duration,
	...otherParameters,
} satisfies KeyList<IcsDurationProperty>;

const attendee = {
	uri: true,
	name: true,
	member: true,
	delegatedFrom: true,
	delegatedTo: true,
	role: true,
	partstat: true,
	dir: true,
	sentBy: true,
	rsvp: true,
	cutype: true,
	language: true,
	...otherParameters,
} satisfies KeyList<IcsAttendee>;

const organizer = {
	uri: true,
	name: true,
	dir: true,
	sentBy: true,
	language: true,
	...otherParameters,
} satisfies KeyList<IcsOrganizer>;

const attachment = {
	type: true,
	url: true,
	formatType: true,
	encoding: true,
	value: true,
	binary: true,
	...otherParameters,
} satisfies KeyList<IcsAttachment>;

const categories = {
	value: true,
	language: true,
	...otherParameters,
} satisfies KeyList<IcsCategories>;

const timezoneName = {
	value: true,
	language: true,
	...otherParameters,
} satisfies KeyList<IcsTimezoneName>;

const resources = {
	value: true,
	altRep: true,
	language: true,
	...otherParameters,
} satisfies KeyList<IcsResources>;

const relatedTo = {
	value: true,
	relationType: true,
	...otherParameters,
} satisfies KeyList<IcsRelatedTo>;

const requestStatus = {
	value: true,
	language: true,
	...otherParameters,
} satisfies KeyList<IcsRequestStatus>;

const requestStatusValue = {
	code: true,
	description: true,
	data: true,
} satisfies KeyList<IcsRequestStatusValue>;

const image = {
	type: true,
	url: true,
	binary: true,
	formatType: true,
	altRep: true,
	display: true,
	...otherParameters,
} satisfies KeyList<IcsImage>;

const conference = {
	value: true,
	features: true,
	label: true,
	language: true,
	...otherParameters,
} satisfies KeyList<IcsConference>;

const geo = { lat: true, lon: true } satisfies KeyList<IcsGeo>;

const recurrenceId = {
	range: true,
	value: true,
	...otherParameters,
} satisfies KeyList<IcsRecurrenceId>;

const recurrenceDate = {
	type: true,
	date: true,
	timezone: true,
	end: true,
	duration: true,
	...otherParameters,
} satisfies KeyList<IcsRecurrenceDate>;

const recurrenceRule = {
	frequency: true,
	until: true,
	count: true,
	interval: true,
	bySecond: true,
	byMinute: true,
	byHour: true,
	byDay: true,
	byMonthday: true,
	byYearday: true,
	byWeekNo: true,
	byMonth: true,
	bySetPos: true,
	workweekStart: true,
	...otherParameters,
} satisfies KeyList<IcsRecurrenceRule>;

const weekdayNumber = {
	day: true,
	occurrence: true,
} satisfies KeyList<IcsWeekdayNumber>;

const trigger = {
	type: true,
	value: true,
	options: true,
	...otherParameters,
} satisfies KeyList<IcsTrigger>;

const triggerOptions = { related: true } satisfies KeyList<IcsTriggerOptions>;

const line = { value: true, options: true } satisfies KeyList<Line>;

const unknownProperty = {
	name: true,
	value: true,
	options: true,
} satisfies KeyList<IcsUnknownProperty>;

const unknownComponent = {
	name: true,
	properties: true,
	components: true,
} satisfies KeyList<IcsUnknownComponent>;

const alarm = {
	action: true,
	trigger: true,
	description: true,
	summary: true,
	attendees: true,
	attachments: true,
	duration: true,
	repeat: true,
	nonStandard: true,
	...unknownComponentValues,
} satisfies KeyList<IcsAlarm>;

/** The properties VEVENT, VTODO and VJOURNAL share. */
const calendarComponent = {
	summary: true,
	uid: true,
	created: true,
	lastModified: true,
	stamp: true,
	start: true,
	location: true,
	categories: true,
	exceptionDates: true,
	recurrenceDates: true,
	recurrenceRule: true,
	url: true,
	geo: true,
	class: true,
	organizer: true,
	sequence: true,
	status: true,
	attachments: true,
	recurrenceId: true,
	attendees: true,
	comments: true,
	contacts: true,
	relatedTo: true,
	requestStatuses: true,
	color: true,
	images: true,
	conferences: true,
	nonStandard: true,
	...unknownComponentValues,
} as const;

const event = {
	...calendarComponent,
	description: true,
	alarms: true,
	timeTransparent: true,
	priority: true,
	resources: true,
	duration: true,
	end: true,
} satisfies KeyList<IcsEvent>;

const todo = {
	...calendarComponent,
	description: true,
	alarms: true,
	completed: true,
	priority: true,
	resources: true,
	percentComplete: true,
	duration: true,
	due: true,
} satisfies KeyList<IcsTodo>;

const journal = {
	...calendarComponent,
	descriptions: true,
} satisfies KeyList<IcsJournal>;

const freeBusy = {
	uid: true,
	start: true,
	end: true,
	stamp: true,
	url: true,
	organizer: true,
	attendees: true,
	comments: true,
	contact: true,
	requestStatuses: true,
	freeBusy: true,
	nonStandard: true,
	...unknownComponentValues,
} satisfies KeyList<IcsFreeBusy>;

const freeBusyTime = {
	type: true,
	values: true,
	...otherParameters,
} satisfies KeyList<IcsFreeBusyTime>;

const freeBusyTimeValue = {
	start: true,
	end: true,
	duration: true,
} satisfies KeyList<IcsFreeBusyTimeValue>;

const timezone = {
	id: true,
	lastModified: true,
	url: true,
	props: true,
	nonStandard: true,
	...unknownComponentValues,
} satisfies KeyList<IcsTimezone>;

const timezoneProp = {
	type: true,
	start: true,
	offsetTo: true,
	offsetFrom: true,
	recurrenceRule: true,
	comments: true,
	recurrenceDates: true,
	names: true,
	nonStandard: true,
	...unknownComponentValues,
} satisfies KeyList<IcsTimezoneProp>;

const calendar = {
	version: true,
	prodId: true,
	calendarScale: true,
	method: true,
	timezones: true,
	events: true,
	todos: true,
	journals: true,
	freeBusy: true,
	names: true,
	descriptions: true,
	uid: true,
	lastModified: true,
	url: true,
	categories: true,
	refreshInterval: true,
	source: true,
	color: true,
	images: true,
	nonStandard: true,
	...unknownComponentValues,
} satisfies KeyList<IcsCalendar>;

type Schema = { _zod: { def: Record<string, unknown> & { type: string } } };

/** The top-level keys of an object schema, through unions, intersections and optionals. */
const schemaKeys = (schema: Schema, keys = new Set<string>()) => {
	const def = schema._zod.def;
	switch (def.type) {
		case "object":
			for (const key of Object.keys(def.shape as object)) keys.add(key);
			break;
		case "intersection":
			schemaKeys(def.left as Schema, keys);
			schemaKeys(def.right as Schema, keys);
			break;
		case "union":
			for (const option of def.options as Schema[]) schemaKeys(option, keys);
			break;
		case "optional":
		case "nullable":
			schemaKeys(def.innerType as Schema, keys);
			break;
		default:
			throw new Error(`Cannot read the keys of a "${def.type}" schema.`);
	}
	return keys;
};

/** The schema of a key inside an object schema, through unions and optionals. */
const schemaAt = (schema: Schema, key: string): Schema => {
	const def = schema._zod.def;
	if (def.type === "object") return (def.shape as Record<string, Schema>)[key];
	if (def.type === "optional") return schemaAt(def.innerType as Schema, key);
	throw new Error(`Cannot read "${key}" of a "${def.type}" schema.`);
};

const sorted = (keys: Iterable<string>) => [...keys].sort();

describe("Tests if every schema has exactly the keys of its type", () => {
	schemaPackageNames.forEach((name) => {
		it(name, async () => {
			const s = await import(name);

			const cases: [string, Schema, Record<string, true>][] = [
				["zIcsProperty", s.zIcsProperty(s.zIcsGeo), property],
				["zIcsText", s.zIcsText, text],
				["zIcsDateObject", s.zIcsDateObject, dateObject],
				["zIcsExceptionDate", s.zIcsExceptionDate, dateObject],
				["zIcsDuration", s.zIcsDuration, duration],
				["zIcsDurationProperty", s.zIcsDurationProperty, durationProperty],
				["zIcsAttendee", s.zIcsAttendee, attendee],
				["zIcsOrganizer", s.zIcsOrganizer, organizer],
				["zIcsAttachment", s.zIcsAttachment, attachment],
				["zIcsCategories", s.zIcsCategories, categories],
				["zIcsTimezoneName", s.zIcsTimezoneName, timezoneName],
				["zIcsResources", s.zIcsResources, resources],
				["zIcsRelatedTo", s.zIcsRelatedTo, relatedTo],
				["zIcsRequestStatus", s.zIcsRequestStatus, requestStatus],
				[
					"zIcsRequestStatus.value",
					schemaAt(s.zIcsRequestStatus, "value"),
					requestStatusValue,
				],
				["zIcsImage", s.zIcsImage, image],
				["zIcsConference", s.zIcsConference, conference],
				["zIcsGeo", s.zIcsGeo, geo],
				["zIcsRecurrenceId", s.zIcsRecurrenceId, recurrenceId],
				["zIcsRecurrenceDate", s.zIcsRecurrenceDate, recurrenceDate],
				["zIcsRecurrenceRule", s.zIcsRecurrenceRule, recurrenceRule],
				["zIcsWeekdayNumber", s.zIcsWeekdayNumber, weekdayNumber],
				["zIcsTrigger", s.zIcsTrigger, trigger],
				["zIcsTriggerOptions", s.zIcsTriggerOptions, triggerOptions],
				["zIcsLine", s.zIcsLine, line],
				["zIcsUnknownProperty", s.zIcsUnknownProperty, unknownProperty],
				["zIcsUnknownComponent", s.zIcsUnknownComponent, unknownComponent],
				["zIcsAlarm", s.zIcsAlarm, alarm],
				["zIcsAudioAlarm", s.zIcsAudioAlarm, alarm],
				["zIcsDisplayAlarm", s.zIcsDisplayAlarm, alarm],
				["zIcsEmailAlarm", s.zIcsEmailAlarm, alarm],
				["zIcsCustomAlarm", s.zIcsCustomAlarm, alarm],
				["zIcsEvent", s.zIcsEvent, event],
				["zIcsTodo", s.zIcsTodo, todo],
				["zIcsJournal", s.zIcsJournal, journal],
				["zIcsFreeBusy", s.zIcsFreeBusy, freeBusy],
				["zIcsFreeBusyTime", s.zIcsFreeBusyTime, freeBusyTime],
				["zIcsFreeBusyValue", s.zIcsFreeBusyValue, freeBusyTimeValue],
				["zIcsTimezone", s.zIcsTimezone, timezone],
				["zIcsTimezoneProp", s.zIcsTimezoneProp, timezoneProp],
				["zIcsCalendar", s.zIcsCalendar, calendar],
			];

			for (const [schemaName, schema, keys] of cases) {
				expect(
					sorted(schemaKeys(schema)),
					`${schemaName} in ${name}`,
				).toEqual(sorted(Object.keys(keys)));
			}
		});
	});
});
