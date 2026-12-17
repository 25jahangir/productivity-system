# FocusFlow — Personal Productivity Management System

A Bengali-first, responsive, local-first productivity app built with Vanilla JavaScript ES modules and IndexedDB.

## Run locally

Because the app uses JavaScript modules, do not open `index.html` directly with `file://`. Start a local static server from this folder:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Included

- Dashboard with daily KPIs and a 7-day focus-time chart
- Task create/edit/delete, date, deadline time, category, priority, estimate, status, notes and daily recurrence
- Task timer with time-entry history
- Pomodoro focus / short break / long break timer
- Monthly calendar with task overview and quick task creation
- Goals with progress tracking
- Productivity analytics and CSV report
- Print-to-PDF report
- JSON backup and restore
- Browser notifications (permission required)
- Light/dark theme
- IndexedDB database with stores for tasks, time entries, focus sessions, goals and settings
- Safe one-time migration from the original `dailyTaskTracker.v1` localStorage format; original localStorage data is retained and the migration is verified before marking complete
- Supabase-ready local-first separation; cloud sync intentionally remains disconnected until project credentials and matching RLS policies are configured

## Data migration

On first launch, the app checks `localStorage.dailyTaskTracker.v1`. It validates the old `days` structure, maps tasks and tracked durations into IndexedDB, reads back and verifies the migrated record counts, then marks migration complete. It does not delete or rewrite the original localStorage key. Legacy active timers are recovered as elapsed duration through the migration timestamp; they are not resumed as running timers.

## Important notes / current limitations

- Supabase authentication and remote sync are not activated. A Supabase project URL, anon key, SQL schema, and Row Level Security policies are required before enabling cloud operations.
- Daily recurrence currently creates the next day's task when a recurring task is first created; it is not yet a full recurrence scheduler.
- The calendar currently shows tasks and lets you add a task on a selected date; it does not implement drag-and-drop scheduling.
- PDF export uses the browser's Print dialog → Save as PDF, avoiding a raster-only PDF dependency.
- Chart visuals are rendered with native HTML/CSS, so the dashboard works without Chart.js or network access (Google Fonts is optional).

## Database schema

- `tasks`: task metadata; indexed by date, status, category
- `timeEntries`: append-only timer records; indexed by taskId and date
- `focusSessions`: completed Pomodoro sessions; indexed by date
- `goals`: user goals and progress
- `settings`: active timer, migration metadata and app settings

## Privacy

All task data stays in the browser's IndexedDB unless the user exports a backup. No data is sent to a server by this build.

### Importing old v1 data from a different browser origin

If the original v2 page was opened as a local `file://` URL and this app is served from `http://localhost`, browsers isolate their localStorage by origin. In that case, open the old page, open Developer Tools → Console, and run:

```js
copy(localStorage.getItem('dailyTaskTracker.v1'))
```

Paste the copied JSON into a plain-text file named `legacy-v1.json`, then use **Settings → Import old v1 data** in FocusFlow. This import adds the legacy tasks and tracked time to IndexedDB without deleting the original data. Avoid importing the same legacy JSON more than once because it can duplicate records.

## Optional Supabase schema

A starter SQL schema with per-user Row Level Security is included at `supabase/schema.sql`. It is a preparation artifact only: the current browser app does not yet authenticate users or sync records to Supabase. Do not disable RLS or use a service-role key in the browser. The next cloud phase needs a Supabase project, Auth setup, the SQL applied in the SQL Editor, and a client-side anon/publishable key protected by these policies.

## Supabase cloud account and sync

The app is configured for the supplied Supabase project using a browser-safe `sb_publishable_` key in `assets/js/supabase.js`. Publishable keys are intended for client applications; access is restricted by the SQL Row Level Security policies. Never put a Supabase `sb_secret_` or `service_role` key in this project.

1. Open the Supabase project SQL Editor.
2. Run the complete `supabase/schema.sql` script.
3. In Authentication → Providers, ensure Email is enabled. For easiest local testing, configure the Site URL and Redirect URLs for the origin where this app is served (for example `http://localhost:8000`).
4. Start the app with `python -m http.server 8000` and open `http://localhost:8000`.
5. Go to Settings → Supabase Account & Cloud Sync. Create an account or sign in, then press **Sync now**.

The app keeps IndexedDB as its local working copy and merges records by ID and update timestamps. It syncs after local changes, every 30 seconds, when the browser returns online or becomes active, and subscribes to Supabase Realtime changes for the signed-in user. Realtime requires the updated `supabase/schema.sql` publication section to be run in the Supabase SQL Editor. Deleting tasks and goals through the app deletes their cloud rows; offline deletions are not queued as tombstones in this version. Browser-side data access is protected by RLS; do not disable RLS. Email confirmation may be required depending on your Supabase Auth settings.


## Automatic multi-browser sync upgrade

Run the updated `supabase/schema.sql` in Supabase SQL Editor once to add the four tables to the `supabase_realtime` publication and enable full old-row payloads for delete events. Keep RLS enabled.

When signed in, FocusFlow:
- Syncs after local changes (debounced).
- Syncs every 30 seconds while the app is open and online.
- Syncs when the browser becomes visible/focused or the network returns.
- Receives INSERT/UPDATE/DELETE events from other signed-in browsers through Supabase Realtime.

This is near-real-time, not guaranteed instantaneous replication. Keep the same Supabase user account on each browser. If Realtime is unavailable, periodic/background sync remains as a fallback. Offline deletion queueing and advanced conflict resolution remain future improvements.


## Smart Daily Planner (v3)

The Quick Add button opens Smart Quick Add with Auto Schedule and Custom Start Time modes. It splits active work duration into 25-minute work blocks, inserts the selected 5- or 15-minute breaks between work blocks (never after the final block), previews the end time, and checks overlaps with other scheduled FocusFlow tasks. Tasks retain their schedule metadata locally and through Supabase task sync.

### Supabase upgrade for Smart Planner

If Supabase is already configured, run the updated `supabase/schema.sql` in the Supabase SQL Editor. The script adds nullable/planner columns to the existing `tasks` table using `ADD COLUMN IF NOT EXISTS`; it does not remove existing task data.

### Planner limitations in this release

- Conflict detection covers other FocusFlow tasks that have planner start/end times. Legacy tasks without planned time blocks cannot be treated as occupied intervals.
- The current task timer remains manually started/stopped; automatic work-to-break timer transitions and drag-and-drop rescheduling are planned follow-up improvements.
- Auto Schedule uses 08:00 as its initial day start and places the task after existing scheduled tasks when needed.

## Purpose-Driven Goal Management

- A goal requires at least five reasons explaining why it matters.
- Goals include a target date, category, ordered action plan, and personal reward.
- Action-plan steps can be checked off; progress is calculated from completed steps.
- Tasks created through Quick Add or the regular task form can be linked to a goal. Linked daily tasks show the goal title and its first motivation reason.
- If a goal needs more time, use **Review & Extend** to record why the first attempt was missed, mistakes, lessons learned, a revised deadline, and a new action plan. Previous attempts remain in goal history.
- Marking a goal achieved preserves the reward and completion timestamp.
- Goal details are stored locally in IndexedDB and synchronized through the `goal_details` JSONB column. Task-to-goal links use `tasks.goal_id`.
- Run the updated `supabase/schema.sql` in Supabase SQL Editor before using cloud sync with the new fields.

## v6 Stability & Safety Update

- IndexedDB schema version 2 adds a persistent `pendingDeletions` store; existing stores and records are retained by the upgrade.
- The first successful cloud sync binds this browser's local dataset to that Supabase user. A different account is blocked from syncing the same local dataset, preventing accidental cross-account uploads. To switch accounts on this browser: export a JSON backup, sign out, clear local data, sign in to the other account, then restore only the data intended for that account.
- Task and goal deletions are queued locally and retried during the next online cloud sync. This protects offline deletions from being re-downloaded later. The queue is scoped to the bound account.
- Goal action-plan steps receive stable IDs. Editing a plan preserves completion state for unchanged matching steps; a revised attempt receives fresh step IDs.
- Restore now offers Replace or Merge instead of silently merging every backup. Always export a backup before Replace.
- Achievement PNG waits for loaded web fonts and requests the app's Hind Siliguri font, improving Bengali text rendering. Browser-specific canvas rendering still needs visual testing.

### Important operational notes
- Do not clear browser site data or manually delete the IndexedDB database during an upgrade; the version-2 database migration is automatic.
- The account lock is intentionally conservative. To use a different Supabase account in the same browser, back up first and clear local data before signing in to the other account.
- Cloud conflict resolution remains timestamp-based and is not a full collaborative merge. Simultaneous edits on multiple devices can still require manual reconciliation.
- Validate the app in a browser and test Supabase Auth/RLS with two separate accounts before production use. Static checks do not prove live integration correctness.
