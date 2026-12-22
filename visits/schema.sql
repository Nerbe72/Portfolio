CREATE TABLE IF NOT EXISTS visits (
  id TEXT PRIMARY KEY,
  started INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  duration_ms INTEGER NOT NULL,
  opens TEXT NOT NULL,
  revision INTEGER NOT NULL,
  state TEXT NOT NULL DEFAULT 'open',
  retry_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS pending ON visits(state,last_seen);
CREATE VIEW IF NOT EXISTS visit_log AS
SELECT datetime(started,'unixepoch','+9 hours') AS visited_kst,
       CAST(duration_ms/1000 AS INTEGER) AS seconds, opens
FROM visits ORDER BY started DESC;
CREATE VIEW IF NOT EXISTS project_totals AS
SELECT j.key AS project, SUM(j.value) AS opens
FROM visits, json_each(visits.opens) j GROUP BY j.key ORDER BY opens DESC;
