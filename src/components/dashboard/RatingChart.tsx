import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useMoodSeries } from "@/hooks/useMoodSeries";
import { useEnergySeries } from "@/hooks/useEnergySeries";
import { format, parseISO } from "date-fns";

type Window = 30 | 90 | 365;
type Kind = "mood" | "energy";

interface RatingChartProps {
  kind: Kind;
  label: string;
}

interface ChartPoint {
  date: string;
  value: number | null;
}

export function RatingChart({ kind, label }: RatingChartProps) {
  const [windowDays, setWindowDays] = useState<Window>(30);
  const moodSeries = useMoodSeries(windowDays);
  const energySeries = useEnergySeries(windowDays);

  // Always build both shapes; pick the relevant one. No conditional hook call.
  const data: ChartPoint[] = (() => {
    const series = kind === "mood" ? moodSeries : energySeries;
    if (!series) return [];
    return series.map((p) => {
      const value = "mood" in p ? p.mood : "energy" in p ? p.energy : null;
      return { date: p.date, value };
    });
  })();

  const color = kind === "mood" ? "var(--chart-1)" : "var(--chart-2)";
  const hasAny = data.some((d) => d.value !== null);
  const allNull = !hasAny;

  return (
    <section className="border-border bg-card rounded-lg border p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-muted-foreground text-xs uppercase tracking-wide">{label}</h2>
        <div className="flex gap-1">
          {([30, 90, 365] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWindowDays(w)}
              className={
                "rounded px-2 py-0.5 text-xs " +
                (windowDays === w
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground")
              }
            >
              {w}d
            </button>
          ))}
        </div>
      </div>

      <div className="h-40 w-full">
        {allNull ? (
          <div className="text-muted-foreground flex h-full w-full items-center justify-center text-sm">
            No {kind} data yet.
          </div>
        ) : (
          <LineChart
            width={700}
            height={160}
            data={data}
            margin={{ top: 4, right: 8, bottom: 0, left: -16 }}
            // Recharts ResponsiveContainer was rendering with width=0 on first
            // mount, leaving a blank canvas. Fixed dimensions + CSS scaling.
            style={{ width: "100%", height: "100%" }}
          >
            <CartesianGrid stroke="var(--border)" strokeDasharray="2 2" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              tickFormatter={(d: string) => {
                try {
                  return format(parseISO(d), "MMM d");
                } catch {
                  return d;
                }
              }}
              minTickGap={32}
            />
            <YAxis
              domain={[1, 5]}
              ticks={[1, 2, 3, 4, 5]}
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              width={28}
            />
            <Tooltip
              contentStyle={{
                background: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: 6,
                fontSize: 12,
              }}
              labelFormatter={(d) => {
                try {
                  return format(parseISO(d as string), "EEE, MMM d");
                } catch {
                  return d as string;
                }
              }}
              formatter={(v) => [v ?? "—", label]}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              dot={false}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        )}
      </div>
    </section>
  );
}
