// Yba Codes — every word this site's own code writes for a visitor, by key.
// Pages call uiStringsFor(config.language) and pass the object into client
// components as props; templates take values through fmt().
export const uiStrings = {
  skipToContent: "Skip to content",
  navLabel: "Site",
  // codes tool
  searchLabel: "Search a code or reward",
  searchPlaceholder: "Search codes…",
  countIdle: "Showing all {count}",
  countFiltered: "{shown} of {count} shown",
  stamp: "Checked {date} · {count} codes working",
  colActions: "Actions",
  statusWorking: "Working",
  statusExpired: "Expired",
  statusReported: "Under review",
  copy: "Copy",
  copied: "Copied!",
  copiedFor: "{code} copied — paste it into the game's redemption box.",
  copyError: "Copy failed — select the code and copy it by hand.",
  reportQuestion: "expired?",
  reportLabel: "Report {code} as expired",
  reportedTag: "Reported — under review",
  reportFailed: "Could not reach the report queue — try again.",
  emptyTitle: "No code matches that search",
  emptyBody:
    "The search looks at code names and rewards. Check the spelling — codes are case sensitive — or clear it to see the whole list.",
  clearSearch: "Clear search",
  moreOptions: "More options",
  srcLinkLabel: "Source: {source}",
  expiredFound: "Found expired",
  sortHint: "Sort the expired codes by {column}",
  // contact form
  contactFormLabel: "Contact form",
  contactHeading: "Send a message",
  fieldName: "Name (optional)",
  fieldEmail: "Reply address (optional)",
  fieldEmailHint: "Only if you want an answer — nothing is sent to you otherwise.",
  fieldMessage: "Your message",
  messageHint: "Say which code you typed, what the game answered, and the day you tried it.",
  send: "Send message",
  sending: "Sending…",
  storedOk: "Message stored — thank you. Reports are checked against the sources and the list is updated.",
  errMissing: "The message needs at least 10 characters — say which code you typed and what the game answered.",
  errEmail: "That reply address does not look right — leave it empty or fix it.",
  errRateLimited: "That is more messages than the form accepts in an hour — try again later.",
  errNetwork: "The message did not go through. Check your connection and try again.",
  errServer: "The message could not be stored just now. Try again in a moment.",
  reportPrefill: "Code {code} no longer redeems. The game said: ",
} as const;

export type UiStrings = typeof uiStrings;

// The site is English-only (config.language "en"); unknown codes fall back to
// the primary set.
export function uiStringsFor(_language?: string): UiStrings {
  return uiStrings;
}

/** Fill a "{name}" template from uiStrings. Unknown keys stay visible so a
 * broken template is noticeable rather than silently empty. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? String(values[key]) : whole,
  );
}
