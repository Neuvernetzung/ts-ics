import type { IcsImage } from "../values/image";
import type { IcsConference } from "../values/conference";
import type { IcsRelatedTo } from "../values/relatedTo";
import type { IcsRequestStatus } from "../values/requestStatus";
import type { IcsCategories } from "../values/categories";
import type { IcsProperty } from "../values/property";
import type { IcsText } from "../values/text";
import type { IcsAttachment } from "../values/attachment";
import type { IcsUnknownComponentValues } from "../unknown";
import type {
  IcsDateObject,
  UnknownTimezoneBehavior,
} from "../values/date";
import type { IcsTimezone } from "./timezone";
import type { ConvertComponentType, ParseComponentType } from "../parse";
import type {
  NonStandardValuesGeneric,
  ParseNonStandardValues,
} from "../nonStandard/nonStandardValues";
import type { IcsClassType } from "../values/class";
import type { IcsGeo } from "../values/geo";
import type { IcsOrganizer } from "../values/organizer";
import type { IcsRecurrenceId } from "../values/recurrenceId";
import type { IcsJournalStatusType } from "../values/status";
import type { IcsRecurrenceRule } from "../values/recurrenceRule";
import type { IcsAttendee } from "../values/attendee";
import type { IcsExceptionDates } from "../values/exceptionDate";
import type { IcsRecurrenceDates } from "../values/recurrenceDate";

export type IcsJournal<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric
> = {
  stamp: IcsDateObject;
  uid: IcsProperty<string>;
  class?: IcsProperty<IcsClassType>;
  created?: IcsDateObject;
  start?: IcsDateObject;
  lastModified?: IcsDateObject;
  organizer?: IcsOrganizer;
  recurrenceId?: IcsRecurrenceId;
  sequence?: IcsProperty<number>;
  status?: IcsProperty<IcsJournalStatusType>;
  summary?: IcsText;
  url?: IcsProperty<string>;
  recurrenceRule?: IcsRecurrenceRule;
  /** Every ATTACH property, with its parameters (RFC 5545 §3.8.1.1). */
  attachments?: IcsAttachment[];
  attendees?: IcsAttendee[];
  categories?: IcsCategories[];
  comments?: IcsText[];
  /** Every CONTACT, with ALTREP and LANGUAGE (RFC 5545 §3.8.4.2). */
  contacts?: IcsText[];
  /** Every RELATED-TO, with RELTYPE (RFC 5545 §3.8.4.5). */
  relatedTo?: IcsRelatedTo[];
  /** Every REQUEST-STATUS, with LANGUAGE (RFC 5545 §3.8.8.3). */
  requestStatuses?: IcsRequestStatus[];
  /** COLOR: a CSS3 color name to show the component with (RFC 7986 §5.9). */
  color?: IcsProperty<string>;
  /** Every IMAGE, with FMTTYPE, ALTREP and DISPLAY (RFC 7986 §5.10). */
  images?: IcsImage[];
  /** Every CONFERENCE, with FEATURE, LABEL and LANGUAGE (RFC 7986 §5.11). */
  conferences?: IcsConference[];
  descriptions?: IcsText[];
  /** GEO: latitude and longitude (RFC 5545 §3.8.1.6). */
  geo?: IcsProperty<IcsGeo>;
  exceptionDates?: IcsExceptionDates;
  /** Every RDATE value: DATE, DATE-TIME or PERIOD, each with the parameters of its line (RFC 5545 §3.8.5.2). */
  recurrenceDates?: IcsRecurrenceDates;
  nonStandard?: Partial<TNonStandardValues>;
  iana?: IcsUnknownComponentValues["iana"];
  unknownComponents?: IcsUnknownComponentValues["unknownComponents"];
};

export type ParseJournalOptions<
  TNonStandardValues extends NonStandardValuesGeneric
> = {
  timezones?: IcsTimezone[];
  onUnknownTimezone?: UnknownTimezoneBehavior;
  nonStandard?: ParseNonStandardValues<TNonStandardValues>;
};

export type ConvertJournal<
  TNonStandardValues extends NonStandardValuesGeneric
> = ConvertComponentType<
  IcsJournal<TNonStandardValues>,
  ParseJournalOptions<TNonStandardValues>
>;

export type ParseJournal<TNonStandardValues extends NonStandardValuesGeneric> =
  ParseComponentType<
    IcsJournal<TNonStandardValues>,
    ParseJournalOptions<TNonStandardValues>
  >;
