CREATE TABLE IF NOT EXISTS contact_limits (
  key text PRIMARY KEY, hits integer NOT NULL, expires timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS contact_expiry ON contact_limits(expires);

CREATE TABLE IF NOT EXISTS newsletter_pending (
  email text PRIMARY KEY, full_name text NOT NULL, token_hash text UNIQUE NOT NULL,
  version text NOT NULL, wording text NOT NULL,
  requested timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS newsletter_events (
  id text PRIMARY KEY, email text NOT NULL,
  action text NOT NULL CHECK (action IN ('confirmed','withdrawn')),
  full_name text, channel text NOT NULL DEFAULT 'EMAIL', source text NOT NULL,
  version text, wording text, requested timestamptz,
  occurred timestamptz NOT NULL DEFAULT now(),
  iys_recorded_at timestamptz
);
CREATE INDEX IF NOT EXISTS newsletter_history ON newsletter_events(email, occurred);

-- Safe to apply to an existing consent ledger. Keep historical events intact.
ALTER TABLE newsletter_events ADD COLUMN IF NOT EXISTS inbox_contact_id text;
