# Brainstorm Stash — Daily Log Book

This file holds ideas from our initial brainstorm that we **deferred** from the MVP so we can keep scope tight. Pull from this when we run the next brainstorm round.

Each item has: a one-line description and a "Why deferred" note. Items are grouped by category.

---

## ⏱️ Time tracking

- **Timeline view** — Visual day strip (00:00 → 24:00) with blocks for activities.
  *Why deferred:* The MVP is day-grain only. Timeline adds a per-event data model and conflict-resolution for overlapping activities — significant scope.
- **Time blocks / Pomodoro** — Log focus sessions with start/end times.
  *Why deferred:* Same as above; would also benefit from notification API which we'd need to opt into explicitly.
- **Hourly check-in prompts** — Browser notifications: "What did you do at 2pm?".
  *Why deferred:* Push notifications require permission UX and a service worker — out of scope for client-side MVP.
- **Sleep & wake logs** — Track sleep time alongside day activity.
  *Why deferred:* Couples with timeline; can be a simple `sleep` field on a day later.

## 🖼️ Media capture

- **Voice notes** — Record audio clips tied to a timestamp.
  *Why deferred:* Needs `MediaRecorder` API, blob storage strategy, and a player UI. Easy to add once the entry model is settled.
- **Photo attachments** — Snap a pic of meals, whiteboards, etc.
  *Why deferred:* Same — easy to bolt on later; the Dexie schema already supports blobs.
- **Sketchpad** — Hand-drawn doodles saved as image.
  *Why deferred:* Needs a canvas drawing library and storage strategy.

## 💭 Mood & wellness extras

- **Energy level** — Separate from mood (you can be happy but tired).
  *Why deferred:* Adds a new slider and one more column on charts. Easy to add once the mood chart is validated.
- **Gratitude list** — 1–3 things per day.
  *Why deferred:* Similar in feel to intentions; would clutter the default template. Could become a separate template.
- **Weather + mood correlation** — Manual weather entry, see if patterns emerge.
  *Why deferred:* Auto-fetching weather requires an external API. Manual entry is fine but feels like noise.

## 🎯 Goals & productivity extras

- **Win of the day** — One highlight to celebrate.
  *Why deferred:* Lifted into the "Quick Day" template as the highlight field. A dedicated status would be a small addition.
- **Lessons learned** — What did today teach you?
  *Why deferred:* Effectively a second reflection prompt — add as a prompt rather than a feature.
- **Word count goal** — Encourages longer reflection.
  *Why deferred:* Pure UI sugar; trivial to add later.

## 📊 Analytics extras

- **Word cloud** — Most-used words across entries.
  *Why deferred:* Requires tokenization + a viz lib (d3-cloud or similar). Not a critical signal vs. the existing charts.
- **Most/least productive weekday** — Aggregate stats.
  *Why deferred:* Quick to derive from the heatmap data; defer until we have enough data points to make it meaningful.

## 🏷️ Organization extras

- **People mentioned** — Track who you spent time with.
  *Why deferred:* Tags already cover this — a dedicated `people` table is overkill for MVP.
- **Places / geo-tag** — Pin a location to an entry.
  *Why deferred:* Auto-detection needs geolocation permission; manual is fine but a weak signal.

## 🔒 Privacy / lock

- **PIN / password lock** — Optional app-level protection.
  *Why deferred:* Needs auth UX, lockout state, and a "forgot PIN" recovery story. IndexedDB is plaintext for MVP and this is called out in the Settings → Privacy panel.
- **Encrypted export/import** — Password-protected JSON backup.
  *Why deferred:* Adds a crypto dependency (and a key-derivation story) for a feature most users won't use.
- **Auto-lock after inactivity** — Requires a foreground timer and the lock UI.
  *Why deferred:* Same as PIN lock.

## 🎨 UX extras

- **Themes beyond light/dark** — Multiple color themes (sepia, nord, solarized).
  *Why deferred:* Dark + light + accent color is enough palette variety for v1. Easy to add more `data-theme` values.
- **Font choices** — Already shipping 3 in MVP. Beyond that (handwriting, mono variants) is a flourish.
- **Print-friendly view** — **Already in MVP** (deferred-listed for completeness; `/print/day/:date` is shipped).
- **Daily writing prompt rotation** — Rotate inspirational questions to fight blank-page syndrome.
  *Why deferred:* Reflection prompt is in MVP. A "daily prompt" on top would need a different surface (not a freeform field).

## 🚀 Fun / novel ideas

- **Time capsule** — Lock entries until a future date, then unlock.
  *Why deferred:* Needs an unlock scheduler + UI for "scheduled to open on…" — small but separate feature.
- **Compare two days** — Side-by-side view of two dates.
  *Why deferred:* Cool but not core. Would lean on existing day-render code.
- **Doodle-of-the-day challenge** — Small creative nudge.
  *Why deferred:* Couples with sketchpad (deferred above).

## 💾 Storage / portability extras

- **Import from Day One / Notion / Obsidian / plain text** — Cross-tool import.
  *Why deferred:* Each format needs a custom parser; not worth the time before we know if users want it.
- **Export to Markdown / PDF** — The MVP exports JSON. Markdown export is one template away; PDF can use `window.print()` from the print view.
- **Auto-save drafts** — For entries in progress across days.
  *Why deferred:* Auto-save to the same `days` row covers it; the "draft vs. final" distinction adds a state machine we don't need yet.
- **Multi-user books** — e.g. personal + work in one app.
  *Why deferred:* IndexDB is per-origin; "books" would just be a `bookId` field. The MVP assumes one book.

## 📦 Technical debt to revisit

- **Migrations** — Schema v1 is shipped; bump to v2 only when we add fields. Dexie's `version().stores().upgrade()` is the path.
- **Indexes review** — The current indexes are tuned for the MVP's queries. If we add timeline or word cloud, revisit.
- **Service worker / true offline** — Implicitly offline, but no install/cache layer for repeat visits.

---

## How to use this file

When we next brainstorm, scan the headings above and pick what feels right. Move the chosen item into the main scope discussion; leave the rest here.
