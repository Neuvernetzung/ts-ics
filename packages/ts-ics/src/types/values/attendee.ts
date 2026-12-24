import type { IcsOtherParameters } from "../unknown";
import type { ConvertLineType, ParseLineType } from "../parse";
import type { CalAddressUri } from "./calAddress";

/** PARTSTAT values for VEVENT (RFC 5545 §3.2.12). */
export const eventAttendeePartStatusTypes = [
  "NEEDS-ACTION",
  "ACCEPTED",
  "DECLINED",
  "TENTATIVE",
  "DELEGATED",
] as const;

/** PARTSTAT values for VTODO (RFC 5545 §3.2.12). */
export const todoAttendeePartStatusTypes = [
  "NEEDS-ACTION",
  "ACCEPTED",
  "DECLINED",
  "TENTATIVE",
  "DELEGATED",
  "COMPLETED",
  "IN-PROCESS",
] as const;

/** PARTSTAT values for VJOURNAL (RFC 5545 §3.2.12). */
export const journalAttendeePartStatusTypes = [
  "NEEDS-ACTION",
  "ACCEPTED",
  "DECLINED",
] as const;

/** Every PARTSTAT value of RFC 5545 §3.2.12, of all components. */
export const attendeePartStatusTypes = todoAttendeePartStatusTypes;

export type IcsAttendeePartStatusTypes = typeof attendeePartStatusTypes;
/** PARTSTAT: a value of RFC 5545 §3.2.12 or an `iana-token` / `x-name`. */
export type IcsAttendeePartStatusType =
  | IcsAttendeePartStatusTypes[number]
  | (string & {});

/** The participation roles of RFC 5545 §3.2.16. */
export const attendeeRoleTypes = [
  "CHAIR",
  "REQ-PARTICIPANT",
  "OPT-PARTICIPANT",
  "NON-PARTICIPANT",
] as const;

export type IcsAttendeeRoleTypes = typeof attendeeRoleTypes;
/** ROLE: a role of RFC 5545 §3.2.16 or an `iana-token` / `x-name`. Missing means `REQ-PARTICIPANT`. */
export type IcsAttendeeRoleType = IcsAttendeeRoleTypes[number] | (string & {});

/** The calendar user types of RFC 5545 §3.2.3. */
export const attendeeCalendarUserTypes = [
  "INDIVIDUAL",
  "GROUP",
  "RESOURCE",
  "ROOM",
  "UNKNOWN",
] as const;

export type IcsAttendeeCalendarUserTypes = typeof attendeeCalendarUserTypes;
/** CUTYPE: a type of RFC 5545 §3.2.3 or an `iana-token` / `x-name`. Missing means `INDIVIDUAL`. */
export type IcsAttendeeCalendarUserType =
  | IcsAttendeeCalendarUserTypes[number]
  | (string & {});

export type IcsAttendee = IcsOtherParameters & {
  /** The CAL-ADDRESS as a complete URI, e.g. `mailto:jane@example.com` (RFC 5545 §3.3.3). */
  uri: CalAddressUri;
  /** CN: the display name (RFC 5545 §3.2.2). */
  name?: string;
  /** MEMBER: the groups the attendee belongs to (RFC 5545 §3.2.11). */
  member?: CalAddressUri[];
  /** DELEGATED-FROM: who delegated the participation (RFC 5545 §3.2.4). */
  delegatedFrom?: CalAddressUri[];
  /** DELEGATED-TO: to whom the participation was delegated (RFC 5545 §3.2.5). */
  delegatedTo?: CalAddressUri[];
  /** ROLE (RFC 5545 §3.2.16), upper-cased when parsing. */
  role?: IcsAttendeeRoleType;
  /** PARTSTAT (RFC 5545 §3.2.12), upper-cased when parsing. The values depend on the component. */
  partstat?: IcsAttendeePartStatusType;
  /** DIR: URI of a directory entry (RFC 5545 §3.2.6). */
  dir?: string;
  /** SENT-BY: who acts on behalf of the attendee (RFC 5545 §3.2.18). */
  sentBy?: CalAddressUri;
  /** RSVP: whether a reply is expected (RFC 5545 §3.2.17). */
  rsvp?: boolean;
  /** CUTYPE (RFC 5545 §3.2.3), upper-cased when parsing. */
  cutype?: IcsAttendeeCalendarUserType;
  /** LANGUAGE: language of `name`, e.g. `de-DE` (RFC 5545 §3.2.10). */
  language?: string;
};

export type ConvertAttendee = ConvertLineType<IcsAttendee>;

export type ParseAttendee = ParseLineType<IcsAttendee>;
