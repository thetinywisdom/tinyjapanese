-- People who asked for an invite on the landing page.
CREATE TABLE IF NOT EXISTS signups (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  -- The "Where are you now?" choice, as the page words it.
  level TEXT NOT NULL,
  -- A random id for this person's links in emails (unsubscribe), so no link carries the email itself.
  token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  unsubscribed_at TEXT
);
