/**
 * dailylog — wordmark, lowercase, plain text.
 * No icon, no tagline in the chrome. The app name in metadata remains "Daily Log Book".
 */
export function Wordmark() {
  return (
    <span
      className="text-foreground select-none font-serif text-base tracking-tight"
      aria-label="dailylog"
    >
      dailylog
    </span>
  );
}
