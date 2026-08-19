CREATE TABLE IF NOT EXISTS players (
    name        TEXT PRIMARY KEY,
    name_lower  TEXT UNIQUE NOT NULL,
    token       TEXT NOT NULL,
    count       INTEGER NOT NULL DEFAULT 0,
    created_at  INTEGER NOT NULL,
    updated_at  INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_players_count ON players (count DESC);
