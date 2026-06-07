import { useEffect, useState, type ReactNode } from "react";
import { Link, Outlet } from "react-router-dom";
import { Wordmark } from "./Wordmark";
import { HistoryPanel } from "./HistoryPanel";

interface AppShellProps {
  children?: ReactNode;
}

/**
 * The app's chrome: top bar (wordmark + Dashboard link) and the History panel overlay.
 *
 * The top bar is intentionally minimal — no theme toggle, no menu, no nav.
 * History is reached via a small link in the bottom-right of the home screen
 * (rendered by the Home route), which flips a URL search param. This component
 * watches the param and shows the overlay.
 */
export function AppShell({ children }: AppShellProps) {
  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(() => {
    function sync() {
      const params = new URLSearchParams(window.location.search);
      setHistoryOpen(params.get("history") === "open");
    }
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("dl:history", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("dl:history", sync);
    };
  }, []);

  return (
    <div className="bg-background text-foreground min-h-dvh">
      <header className="border-border/40 border-b">
        <div className="mx-auto flex h-12 max-w-3xl items-center justify-between px-4">
          <Link to="/" className="block">
            <Wordmark />
          </Link>
          <Link
            to="/dashboard"
            className="text-muted-foreground hover:text-foreground text-xs"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {children ?? <Outlet />}
      </main>

      <HistoryPanel open={historyOpen} onClose={closeHistory} />
    </div>
  );
}

function closeHistory() {
  const url = new URL(window.location.href);
  if (url.searchParams.get("history")) {
    url.searchParams.delete("history");
    window.history.pushState({}, "", url.toString());
    window.dispatchEvent(new Event("dl:history"));
  }
}
