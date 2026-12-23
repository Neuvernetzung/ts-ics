import type { IcsOtherParameters } from "../unknown";
import type { ConvertLineType, ParseLineType } from "../parse";

export const attendeePartStatusTypes = [
  "NEEDS-ACTION",
  "ACCEPTED",
  "DECLINED",
  "TENTATIVE",
  "DELEGATED",
] as const;

export type IcsAttendeePartStatusTypes = typeof attendeePartStatusTypes;
export type IcsAttendeePartStatusType = IcsAttendeePartStatusTypes[number];

export type IcsAttendee = IcsOtherParameters & {
  email: string;
  name?: string;
  /** MEMBER: the groups the attendee belongs to (RFC 5545 3.2.11). */
  member?: string[];
  /** DELEGATED-FROM: who delegated the participation (RFC 5545 3.2.4). */
  delegatedFrom?: string[];
  /** DELEGATED-TO: to whom the participation was delegated (RFC 5545 3.2.5). */
  delegatedTo?: string[];
  role?: string;
  partstat?: IcsAttendeePartStatusType;
  dir?: string;
  sentBy?: string;
  rsvp?: boolean;
  cutype?: string;
};

export type ConvertAttendee = ConvertLineType<IcsAttendee>;

export type ParseAttendee = ParseLineType<IcsAttendee>;
