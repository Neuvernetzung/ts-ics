// https://icalendar.org/iCalendar-RFC-5545/3-3-11-text.html
// According to RFC 5545:
// ESCAPED-CHAR = ("\\" / "\;" / "\," / "\N" / "\n")
//    ; \\ encodes \, \N or \n encodes newline
//    ; \; encodes ;, \, encodes ,
//    ; Note: A COLON character in a TEXT property value SHALL NOT be escaped
//
// TSAFE-CHAR excludes CONTROL characters (except HTAB), so CRLF, a bare CR and
// a bare LF are all encoded as "\n" and other control characters are dropped.
import { replaceLineBreaksAndControls } from "./sanitize";

export const escapeTextString = (inputString: string) =>
  replaceLineBreaksAndControls(inputString.replace(/[\\;,]/g, "\\$&"), "\\n");
