import { StreakCard } from "@/components/dashboard/StreakCard";
import { ActivityHeatmap } from "@/components/dashboard/ActivityHeatmap";
import { RatingChart } from "@/components/dashboard/RatingChart";
import { ErrorBoundary } from "@/components/ErrorBoundary";

/**
 * /dashboard — a single-column view of streaks, activity heatmap, and rating charts.
 * Charts read from live Dexie queries; cells in the heatmap are clickable.
 *
 * Each section is wrapped in an ErrorBoundary so a single broken chart
 * doesn't take down the whole page.
 */
export function Dashboard() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-foreground font-serif text-2xl tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1 text-sm">A look at the last year.</p>
      </header>

      <ErrorBoundary label="Streaks">
        <StreakCard />
      </ErrorBoundary>
      <ErrorBoundary label="Activity">
        <ActivityHeatmap />
      </ErrorBoundary>
      <ErrorBoundary label="Mood chart">
        <RatingChart kind="mood" label="Mood" />
      </ErrorBoundary>
      <ErrorBoundary label="Energy chart">
        <RatingChart kind="energy" label="Energy" />
      </ErrorBoundary>
    </div>
  );
}
