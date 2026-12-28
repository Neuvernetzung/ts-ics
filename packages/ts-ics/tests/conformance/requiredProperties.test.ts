import type {
	VALARM_TO_KEYS,
	VCALENDAR_TO_KEYS,
	VEVENT_TO_KEYS,
	VFREEBUSY_TO_KEYS,
	VJOURNAL_TO_KEYS,
	VTIMEZONE_PROP_TO_KEYS,
	VTIMEZONE_TO_KEYS,
	VTODO_TO_KEYS,
} from "@/constants";
import type {
	IcsAudioAlarm,
	IcsCalendar,
	IcsDisplayAlarm,
	IcsEmailAlarm,
	IcsEvent,
	IcsFreeBusy,
	IcsJournal,
	IcsTimezone,
	IcsTimezoneProp,
	IcsTodo,
} from "@/types";
import type { COMPONENTS, ComponentId } from "./matrix";

// #296: each component type requires exactly the properties the matrix marks as required.
// Checked by the compiler (`npm run type-check`); the test only gives it a name.

/** Keys that are optional in at least one member of a union. */
type OptionalSomewhere<T> = T extends unknown
	? {
			[K in keyof T]-?: Partial<Pick<T, K>> extends Pick<T, K> ? K : never;
		}[keyof T]
	: never;

/** Keys every member of a union requires. */
type RequiredKeys<T> = Exclude<keyof T, OptionalSomewhere<T>>;

/** The property names of the keys a type requires. */
type RequiredByType<
	T,
	TKeys extends Record<string, string>,
> = TKeys[RequiredKeys<T> & keyof TKeys];

/** The property names the matrix marks as required in a component. */
type RequiredByMatrix<TId extends ComponentId> = {
	[P in keyof (typeof COMPONENTS)[TId]["properties"]]: (typeof COMPONENTS)[TId]["properties"][P] extends
		| "1"
		| "+"
		? P
		: never;
}[keyof (typeof COMPONENTS)[TId]["properties"]];

it("requires the required properties of every component", () => {
	expectTypeOf<
		RequiredByType<IcsCalendar, typeof VCALENDAR_TO_KEYS>
	>().toEqualTypeOf<RequiredByMatrix<"VCALENDAR">>();
	expectTypeOf<RequiredByType<IcsEvent, typeof VEVENT_TO_KEYS>>().toEqualTypeOf<
		RequiredByMatrix<"VEVENT">
	>();
	expectTypeOf<RequiredByType<IcsTodo, typeof VTODO_TO_KEYS>>().toEqualTypeOf<
		RequiredByMatrix<"VTODO">
	>();
	expectTypeOf<
		RequiredByType<IcsJournal, typeof VJOURNAL_TO_KEYS>
	>().toEqualTypeOf<RequiredByMatrix<"VJOURNAL">>();
	expectTypeOf<
		RequiredByType<IcsFreeBusy, typeof VFREEBUSY_TO_KEYS>
	>().toEqualTypeOf<RequiredByMatrix<"VFREEBUSY">>();
	expectTypeOf<
		RequiredByType<IcsTimezone, typeof VTIMEZONE_TO_KEYS>
	>().toEqualTypeOf<RequiredByMatrix<"VTIMEZONE">>();
	expectTypeOf<
		RequiredByType<IcsTimezoneProp, typeof VTIMEZONE_PROP_TO_KEYS>
	>().toEqualTypeOf<RequiredByMatrix<"STANDARD">>();
	expectTypeOf<
		RequiredByType<IcsTimezoneProp, typeof VTIMEZONE_PROP_TO_KEYS>
	>().toEqualTypeOf<RequiredByMatrix<"DAYLIGHT">>();
	expectTypeOf<
		RequiredByType<IcsAudioAlarm, typeof VALARM_TO_KEYS>
	>().toEqualTypeOf<RequiredByMatrix<"VALARM:AUDIO">>();
	expectTypeOf<
		RequiredByType<IcsDisplayAlarm, typeof VALARM_TO_KEYS>
	>().toEqualTypeOf<RequiredByMatrix<"VALARM:DISPLAY">>();
	expectTypeOf<
		RequiredByType<IcsEmailAlarm, typeof VALARM_TO_KEYS>
	>().toEqualTypeOf<RequiredByMatrix<"VALARM:EMAIL">>();
});
