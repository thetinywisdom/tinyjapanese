-- Daily totals for our own visit counter (site/src/count.ts). One row per day, event and label, holding a number.
-- Nothing here can hold a person or a device: no id, no IP, no user agent, no time finer than the day.
-- Rows older than 12 months are deleted once a day.
CREATE TABLE counts (
  day TEXT NOT NULL,        -- YYYY-MM-DD, UTC
  event TEXT NOT NULL,      -- one of a fixed list, e.g. "view"
  label TEXT NOT NULL,      -- one of a fixed list per event, or a referring site's name; '' when none
  n INTEGER NOT NULL,       -- how many that day
  PRIMARY KEY (day, event, label)
) WITHOUT ROWID;
