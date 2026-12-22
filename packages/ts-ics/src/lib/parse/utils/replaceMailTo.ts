/** Removes a leading `mailto:` scheme (case-insensitive) from a CAL-ADDRESS. */
export const replaceMailTo = (mailString: string) =>
  mailString.replace(/^mailto:/i, "");
