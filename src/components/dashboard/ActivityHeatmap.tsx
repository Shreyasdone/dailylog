import { useNavigate } from "react-router-dom";
import { parseISO, getMonth, getYear } from "date-fns";
import { useActivityHeatmap, type Intensity } from "@/hooks/useActivity";

const CELL = 12; // px
const GAP = 2; // px

const COLORS: Record<Intensity, string> = {
  0: "var(--muted)",
  1: "oklch(0.85 0.05 200)",
  2: "oklch(0.72 0.10 200)",
  3: "oklch(0.55 0.14 200)",
  4: "oklch(0.38 0.16 200)",
};

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAY_LABELS = ["Mon", "", "Wed", "", "Fri", "", ""];

/**
 * GitHub-style 53-week activity heatmap. Each cell is one day.
 * Cells are clickable; clicking navigates to /:date.
 */
export function ActivityHeatmap() {
  const weeks = useActivityHeatmap(53);
  const navigate = useNavigate();

  if (!weeks) {
    return (
      <section className="border-border bg-card rounded-lg border p-5">
        <h2 className="text-muted-foreground text-xs uppercase tracking-wide">Activity</h2>
        <div className="text-muted-foreground mt-3 text-sm">Loading…</div>
      </section>
    );
  }

  // Build month labels at the top: month label sits at the first week whose
  // day-0 (Monday) falls in that month, or starts a new month.
  const monthMarkers: { x: number; label: string }[] = [];
  let lastMonth = -1;
  weeks.forEach((w, i) => {
    const firstDay = parseISO(w.days[0]!.date);
    const m = getMonth(firstDay);
    if (m !== lastMonth) {
      monthMarkers.push({ x: i * (CELL + GAP), label: MONTH_LABELS[m]! });
      lastMonth = m;
    }
  });

  // Show year on first marker if the data spans multiple years.
  const firstYear = getYear(parseISO(weeks[0]!.days[0]!.date));
  const lastYear = getYear(parseISO(weeks[weeks.length - 1]!.days[6]!.date));
  if (firstYear !== lastYear) {
    const first = monthMarkers[0];
    if (first) first.label = `${MONTH_LABELS[getMonth(parseISO(weeks[0]!.days[0]!.date))]} ${firstYear}`;
  }

  const width = weeks.length * (CELL + GAP);
  const height = 7 * (CELL + GAP) + 16; // +16 for month labels

  return (
    <section className="border-border bg-card rounded-lg border p-5">
      <h2 className="text-muted-foreground mb-3 text-xs uppercase tracking-wide">Activity</h2>

      <div className="overflow-x-auto">
        <svg
          width={width + 28} // +28 for weekday labels
          height={height}
          role="img"
          aria-label="Activity heatmap"
        >
          {/* Weekday labels (left) */}
          {WEEKDAY_LABELS.map((label, i) =>
            label ? (
              <text
                key={i}
                x={0}
                y={16 + i * (CELL + GAP) + CELL - 2}
                className="fill-[var(--muted-foreground)]"
                fontSize={9}
              >
                {label}
              </text>
            ) : null,
          )}

          {/* Month labels (top) */}
          {monthMarkers.map((m, i) => (
            <text
              key={i}
              x={28 + m.x}
              y={10}
              className="fill-[var(--muted-foreground)]"
              fontSize={9}
            >
              {m.label}
            </text>
          ))}

          {/* Cells */}
          {weeks.map((w, wi) =>
            w.days.map((cell, di) => (
              <rect
                key={cell.date}
                x={28 + wi * (CELL + GAP)}
                y={16 + di * (CELL + GAP)}
                width={CELL}
                height={CELL}
                rx={2}
                fill={COLORS[cell.intensity]}
                className="cursor-pointer transition-opacity hover:opacity-70"
                onClick={() => navigate(`/${cell.date}`)}
              >
                <title>
                  {cell.date} · intensity {cell.intensity}
                </title>
              </rect>
            )),
          )}
        </svg>
      </div>

      <div className="text-muted-foreground mt-2 flex items-center justify-end gap-1 text-xs">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="inline-block h-3 w-3 rounded-sm"
            style={{ background: COLORS[i as Intensity] }}
          />
        ))}
        <span>More</span>
      </div>
    </section>
  );
}
