# Delivery map

## Phase 1 — Source audit and foundation
- Audited `daily-task-tracker-v2 (1).html` and documented its schema, timer, storage, reporting and safety issues.
- Introduced modular ES modules, IndexedDB schema, responsive application shell and accessible status messages.

## Phase 2 — Data foundation and essential productivity
- Added safe migration from `dailyTaskTracker.v1` localStorage.
- Added verified migration metadata while retaining the original source data.
- Added task metadata, CRUD, status, search/filter, task timer, time-entry history, JSON backup/restore, CSV and print-to-PDF.

## Phase 3 — Advanced productivity
- Added Pomodoro focus/break timer, calendar, goals, notifications, analytics, weekly chart and light/dark theme.
- Prepared local-first repository boundaries and schema for future Supabase sync.

## Not activated yet
- Supabase authentication and actual multi-device cloud synchronization require the user's Supabase project URL/key and database/RLS setup. No credentials are fabricated or embedded.

## v6 — Stability & Safety
- IndexedDB v2 pending deletion queue
- Browser-local Supabase account binding
- Goal action-step stable IDs and progress preservation
- Safer explicit Replace/Merge backup restore
- Achievement PNG waits for web fonts for Bengali rendering
- Remaining: full multi-device conflict resolution, browser QA, and live Supabase two-account validation
