import type { IcsOtherParameters } from "../unknown";
import type { ConvertLineType, ParseLineType } from "../parse";
import type { CalAddressUri } from "./calAddress";

export type IcsOrganizer = IcsOtherParameters & {
  /** CN: the display name (RFC 5545 §3.2.2). */
  name?: string;
  /** The CAL-ADDRESS as a complete URI, e.g. `mailto:jane@example.com` (RFC 5545 §3.3.3). */
  uri: CalAddressUri;
  /** DIR: URI of a directory entry (RFC 5545 §3.2.6). */
  dir?: string;
  /** SENT-BY: who acts on behalf of the organizer (RFC 5545 §3.2.18). */
  sentBy?: CalAddressUri;
  /** LANGUAGE: language of `name`, e.g. `de-DE` (RFC 5545 §3.2.10). */
  language?: string;
};

export type ConvertOrganizer = ConvertLineType<IcsOrganizer>;

export type ParseOrganizer = ParseLineType<IcsOrganizer>;
