import { Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { Home } from "@/routes/Home";
import { DayEditor } from "@/routes/DayEditor";
import { Dashboard } from "@/routes/Dashboard";

/**
 * Top-level routes.
 *  /            → Home (Start blank + 3 template cards + History)
 *  /:date       → DayEditor (today's, blank, or template-launched day)
 *  /dashboard   → Dashboard (streak, heatmap, mood/energy charts)
 *  History is an overlay panel driven by URL search param, not a route.
 */
export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/:date" element={<DayEditor />} />
      </Routes>
    </AppShell>
  );
}
