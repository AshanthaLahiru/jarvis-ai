CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY,
  title TEXT NOT NULL CHECK (char_length(btrim(title)) > 0),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED')),
  due_at TIMESTAMPTZ,
  priority_position INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  CONSTRAINT tasks_status_priority_consistency CHECK (
    (status = 'ACTIVE' AND priority_position IS NOT NULL AND priority_position >= 0 AND completed_at IS NULL)
    OR (status = 'COMPLETED' AND priority_position IS NULL AND completed_at IS NOT NULL)
  ),
  CONSTRAINT tasks_active_priority_unique UNIQUE (priority_position) DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX IF NOT EXISTS tasks_status_priority_idx
  ON tasks (status, priority_position);
