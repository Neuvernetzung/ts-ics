import type * as V2 from "ts-ics-v2";

import type {
  V2IcsAlarm,
  V2IcsAttachment,
  V2IcsAttendee,
  V2IcsCalendar,
  V2IcsDateObject,
  V2IcsEvent,
  V2IcsFreeBusy,
  V2IcsJournal,
  V2IcsOrganizer,
  V2IcsRecurrenceRule,
  V2IcsTimezone,
  V2IcsTimezoneProp,
  V2IcsTodo,
  V2IcsTrigger,
} from "../src";

type NonStandard = { wtf: string };

// The input types are copied from ts-ics v2; they must stay identical to the published ones.
it("the v2 input types match ts-ics@2.4.10", () => {
  expectTypeOf<V2IcsCalendar<NonStandard>>().toEqualTypeOf<
    V2.IcsCalendar<NonStandard>
  >();
  expectTypeOf<V2IcsEvent<NonStandard>>().toEqualTypeOf<
    V2.IcsEvent<NonStandard>
  >();
  expectTypeOf<V2IcsTodo<NonStandard>>().toEqualTypeOf<
    V2.IcsTodo<NonStandard>
  >();
  expectTypeOf<V2IcsJournal<NonStandard>>().toEqualTypeOf<
    V2.IcsJournal<NonStandard>
  >();
  expectTypeOf<V2IcsFreeBusy<NonStandard>>().toEqualTypeOf<
    V2.IcsFreeBusy<NonStandard>
  >();
  expectTypeOf<V2IcsAlarm<NonStandard>>().toEqualTypeOf<
    V2.IcsAlarm<NonStandard>
  >();
  expectTypeOf<V2IcsTimezone<NonStandard>>().toEqualTypeOf<
    V2.IcsTimezone<NonStandard>
  >();
  expectTypeOf<V2IcsTimezoneProp<NonStandard>>().toEqualTypeOf<
    V2.IcsTimezoneProp<NonStandard>
  >();
  expectTypeOf<V2IcsDateObject>().toEqualTypeOf<V2.IcsDateObject>();
  expectTypeOf<V2IcsAttendee>().toEqualTypeOf<V2.IcsAttendee>();
  expectTypeOf<V2IcsOrganizer>().toEqualTypeOf<V2.IcsOrganizer>();
  expectTypeOf<V2IcsAttachment>().toEqualTypeOf<V2.IcsAttachment>();
  expectTypeOf<V2IcsTrigger>().toEqualTypeOf<V2.IcsTrigger>();
  expectTypeOf<V2IcsRecurrenceRule>().toEqualTypeOf<V2.IcsRecurrenceRule>();
});
