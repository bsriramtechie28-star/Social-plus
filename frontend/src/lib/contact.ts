/**
 * Builds a Gmail compose URL.
 *
 * Used instead of `mailto:`, which hands the address to whatever the OS has
 * registered as the default mail client (Outlook on most Windows machines)
 * rather than opening Gmail in the browser.
 *
 * Open the result in a new tab (`target="_blank" rel="noreferrer"`).
 */
export function gmailCompose(email: string): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
}
