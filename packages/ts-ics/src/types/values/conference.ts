import type { IcsProperty } from "./property";

/** The conference features of RFC 7986 §6.3. */
export const conferenceFeatures = [
  "AUDIO",
  "CHAT",
  "FEED",
  "MODERATOR",
  "PHONE",
  "SCREEN",
  "VIDEO",
] as const;

export type IcsConferenceFeatures = typeof conferenceFeatures;
export type IcsConferenceFeature = IcsConferenceFeatures[number];

/**
 * CONFERENCE: the URI of a way to join a conference, with the `FEATURE`, `LABEL` and `LANGUAGE`
 * parameters (RFC 7986 §5.11). The property may occur several times.
 */
export type IcsConference = IcsProperty<string> & {
  /** FEATURE: what the conference offers (RFC 7986 §6.3), upper-cased. IANA and X- features are kept as they are. */
  features?: (IcsConferenceFeature | (string & {}))[];
  /** LABEL: text to show for the conference, e.g. `Attendee dial-in` (RFC 7986 §6.4). */
  label?: string;
  /** LANGUAGE: language of the label, e.g. `de-DE` (RFC 5545 §3.2.10). */
  language?: string;
};
