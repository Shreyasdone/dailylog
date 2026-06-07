import { useHighlight } from "@/hooks/useHighlight";

interface HighlightInputProps {
  date: string;
}

/** One-line input for the day's highlight (used as the history preview). */
export function HighlightInput({ date }: HighlightInputProps) {
  const { highlight, set } = useHighlight(date);

  return (
    <section className="space-y-2">
      <h2 className="text-muted-foreground text-xs uppercase tracking-wide">Highlight</h2>
      <input
        type="text"
        value={highlight ?? ""}
        onChange={(e) => set(e.target.value)}
        placeholder="One line for today…"
        className="border-border bg-background text-foreground placeholder:text-muted-foreground/60 focus:border-foreground/30 w-full rounded-md border px-3 py-2 text-sm focus:outline-none"
      />
    </section>
  );
}
