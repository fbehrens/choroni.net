CREATE TABLE bookings (
  code         TEXT PRIMARY KEY,               -- guest-facing booking code / payment reference
  room         TEXT NOT NULL,                  -- prices.csv id
  rooms        INTEGER NOT NULL DEFAULT 1,     -- number of rooms of that type
  check_in     TEXT NOT NULL,                  -- YYYY-MM-DD
  check_out    TEXT NOT NULL,                  -- YYYY-MM-DD, exclusive
  name         TEXT NOT NULL,
  email        TEXT NOT NULL DEFAULT '',
  phone        TEXT NOT NULL DEFAULT '',
  lang         TEXT NOT NULL DEFAULT 'en',
  total        INTEGER NOT NULL,               -- US$
  deposit      INTEGER NOT NULL,               -- US$, paid in advance
  status       TEXT NOT NULL,                  -- requested | confirmed | cancelled | expired
  note         TEXT NOT NULL DEFAULT '',       -- internal (payment reference, remarks)
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_by   TEXT NOT NULL DEFAULT 'guest'
);
CREATE INDEX bookings_status_dates ON bookings (status, check_in, check_out);
