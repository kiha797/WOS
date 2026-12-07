CREATE TABLE IF NOT EXISTS user_favorites (
  user_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS company_logos (
  company TEXT NOT NULL,
  variant TEXT NOT NULL,
  data_url TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (company, variant)
);

CREATE TABLE IF NOT EXISTS delivery_notices (
  company TEXT PRIMARY KEY,
  memo TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);
