-- Answers produced by Workers AI, cached so the same question costs nothing twice.
CREATE TABLE IF NOT EXISTS ai_qa (
  qkey TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  created INTEGER NOT NULL
);

-- Daily counters: per visitor, and in aggregate, to stay inside the free allowance.
CREATE TABLE IF NOT EXISTS ai_usage (
  day TEXT NOT NULL,
  who TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, who)
);
