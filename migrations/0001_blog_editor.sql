-- Single owner. Initialise once with a private, single-use activation hash.
CREATE TABLE IF NOT EXISTS desk_owner (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  salt TEXT NOT NULL,
  activation TEXT,
  credential TEXT,
  CHECK ((activation IS NULL) <> (credential IS NULL))
);
CREATE TABLE IF NOT EXISTS desk_session (
  digest TEXT PRIMARY KEY,
  expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS desk_attempt (
  bucket TEXT PRIMARY KEY,
  tries INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS desk_content (
  id TEXT PRIMARY KEY NOT NULL,
  revision TEXT NOT NULL,
  base_revision TEXT NOT NULL,
  draft TEXT,
  published TEXT
);
CREATE TABLE IF NOT EXISTS desk_image (
  path TEXT PRIMARY KEY NOT NULL,
  mime TEXT NOT NULL,
  bytes BLOB NOT NULL
);
