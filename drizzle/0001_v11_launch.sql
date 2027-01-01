CREATE TABLE IF NOT EXISTS rate_limits (
  identity TEXT NOT NULL,
  bucket TEXT NOT NULL,
  window INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (identity, bucket, window)
);
CREATE INDEX IF NOT EXISTS rate_limits_expires ON rate_limits(expires);
CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('review','bug','feature','contact','privacy')),
  rating INTEGER CHECK(rating BETWEEN 1 AND 5),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  email TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','reviewed','resolved')),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS feedback_created ON feedback(created_at DESC);
