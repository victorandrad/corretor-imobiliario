-- Conteúdo do site (armazenado como JSONB — upsert sempre no id=1)
CREATE TABLE IF NOT EXISTS site_content (
  id         INTEGER PRIMARY KEY DEFAULT 1,
  content    JSONB       NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Registro de uploads
CREATE TABLE IF NOT EXISTS uploads (
  id            SERIAL      PRIMARY KEY,
  filename      TEXT        NOT NULL UNIQUE,
  original_name TEXT,
  mime_type     TEXT,
  size_bytes    INTEGER,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
