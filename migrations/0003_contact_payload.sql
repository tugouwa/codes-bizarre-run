-- The contact form's storage moves to the payload-JSON contract:
-- one row per message as (id "msg_" + 16 hex, path, payload JSON, created_at),
-- with the sender fields inside payload so the owner's inbox tooling reads
-- one uniform shape. Existing rows are carried over; the per-IP hash moves
-- into payload (json_extract) and keeps serving the sliding-hour rate limit.
CREATE TABLE shipsite_contact_messages_v3 (
  id TEXT PRIMARY KEY,
  path TEXT,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);

INSERT INTO shipsite_contact_messages_v3 (id, path, payload, created_at)
SELECT
  id,
  COALESCE(context, '/contact/'),
  json_object(
    'name', name,
    'email', email,
    'message', message,
    'context', context,
    'ip_hash', ip_hash
  ),
  created_at
FROM shipsite_contact_messages;

DROP TABLE shipsite_contact_messages;
ALTER TABLE shipsite_contact_messages_v3 RENAME TO shipsite_contact_messages;

CREATE INDEX IF NOT EXISTS idx_contact_created_at
  ON shipsite_contact_messages (created_at);
