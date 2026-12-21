-- The contact form's storage (backend contract: POST /api/_site/contact).
-- One append-only table; the rate limit (5 messages per hour per IP) counts
-- rows in this table over a sliding hour, so no counter state is kept.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT,
  message TEXT NOT NULL,
  context TEXT,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contact_ip_time
  ON shipsite_contact_messages (ip_hash, created_at);
