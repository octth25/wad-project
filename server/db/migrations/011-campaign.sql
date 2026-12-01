CREATE TABLE campaign_state (
  id text PRIMARY KEY CHECK (id = 'sab-2026'),
  draft jsonb,
  published jsonb,
  demo_now text NOT NULL,
  interview_date date NOT NULL,
  schedule_confirmed boolean NOT NULL DEFAULT false
);

CREATE TABLE campaign_positions (
  campaign_id text NOT NULL REFERENCES campaign_state(id),
  id text NOT NULL,
  department_id text NOT NULL,
  PRIMARY KEY (campaign_id, id)
);
