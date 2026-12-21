-- The measurement kit's event record: one row per accepted event
-- (POST /api/_site/events). Aggregate events — the default, and the only
-- mode this site runs — carry sid = NULL and keep no identifiers.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT,
  props TEXT,
  sid TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_created ON shipsite_events (created_at);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_name ON shipsite_events (name);
