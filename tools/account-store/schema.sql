-- Apply to the D1 database bound to the Worker as DB. Safe to apply again.
CREATE TABLE IF NOT EXISTS account_kv (
  k TEXT PRIMARY KEY NOT NULL,
  v TEXT NOT NULL,
  expires_ms INTEGER
);
CREATE INDEX IF NOT EXISTS account_expiry ON account_kv(expires_ms) WHERE expires_ms IS NOT NULL;

-- The revision, comparison summary and character change together in one row.
CREATE TABLE IF NOT EXISTS account_saves (
  username TEXT PRIMARY KEY NOT NULL,
  rev INTEGER NOT NULL CHECK (rev > 0),
  meta TEXT NOT NULL,
  data TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS account_scores (
  k TEXT NOT NULL,
  member TEXT NOT NULL,
  score REAL NOT NULL,
  PRIMARY KEY (k, member)
);
CREATE INDEX IF NOT EXISTS account_ladder ON account_scores(k, score, member);
