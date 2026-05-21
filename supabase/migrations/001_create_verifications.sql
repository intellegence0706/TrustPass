-- TrustPass: verification records table
-- Run via: supabase db push  OR  paste into Supabase SQL editor

CREATE TABLE IF NOT EXISTS verifications (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name        TEXT,
  id_number        TEXT,
  is_verified      BOOLEAN     NOT NULL,
  confidence_score NUMERIC(5, 2) NOT NULL,
  ocr_confidence   NUMERIC(5, 2),
  status           TEXT        NOT NULL CHECK (status IN ('SUCCESS', 'FAILED')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for time-series queries (dashboards, audits)
CREATE INDEX IF NOT EXISTS verifications_created_at_idx ON verifications (created_at DESC);

-- Enable Row Level Security (records are written server-side via service role key)
ALTER TABLE verifications ENABLE ROW LEVEL SECURITY;

-- No public read/write — all access goes through the service role in the API route
