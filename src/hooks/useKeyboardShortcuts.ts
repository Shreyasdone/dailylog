import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

interface ShortcutMap {
  [key: string]: () => void;
}

function isTextEntry(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return false;
}

/**
 * Register global keyboard shortcuts. Ignored when focus is in a text field.
 * `?` always opens the help dialog, even in text fields.
 */
export function useKeyboardShortcuts(
  shortcuts: ShortcutMap,
  onShowHelp?: () => void,
) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        onShowHelp?.();
        return;
      }
      if (isTextEntry(e.target)) return;
      const handler = shortcuts[e.key.toLowerCase()];
      if (handler) {
        e.preventDefault();
        handler();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcuts, onShowHelp]);
}

export function useAppShortcuts(opts: {
  openSearch?: () => void;
  openHelp?: () => void;
  closeDialog?: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  useKeyboardShortcuts(
    {
      t: () => navigate("/"),
      n: () => navigate("/"),
      "/": () => opts.openSearch?.(),
      "[": () => navigate(shiftDay(location.pathname, -1)),
      "]": () => navigate(shiftDay(location.pathname, 1)),
      escape: () => opts.closeDialog?.(),
    },
    opts.openHelp,
  );
}

function shiftDay(current: string, days: number): string {
  const match = current.match(/^\/(\d{4}-\d{2}-\d{2})$/);
  if (!match) return current;
  const d = new Date(match[1]!);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `/${y}-${m}-${dd}`;
}
