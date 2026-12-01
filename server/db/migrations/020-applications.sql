CREATE TABLE applications (
  id text PRIMARY KEY,
  applicant_id text NOT NULL REFERENCES users(id),
  campaign_id text NOT NULL,
  position_id text NOT NULL,
  student_name text NOT NULL,
  student_id text NOT NULL,
  student_email text NOT NULL,
  submitted_at text NOT NULL,
  motivation text NOT NULL,
  availability_ids text[] NOT NULL,
  screening_status text NOT NULL DEFAULT 'Pending'
    CHECK (screening_status IN ('Pending', 'Shortlisted', 'Rejected')),
  internal_note text NOT NULL DEFAULT '',
  UNIQUE (applicant_id, campaign_id, position_id),
  FOREIGN KEY (campaign_id, position_id) REFERENCES campaign_positions(campaign_id, id)
);

CREATE TABLE application_cvs (
  application_id text PRIMARY KEY REFERENCES applications(id),
  name text NOT NULL,
  media_type text NOT NULL CHECK (media_type = 'application/pdf'),
  size integer NOT NULL CHECK (size > 0 AND size <= 5242880),
  storage_key text NOT NULL UNIQUE
);

CREATE TABLE application_counters (
  campaign_id text PRIMARY KEY REFERENCES campaign_state(id),
  next_number integer NOT NULL CHECK (next_number > 0)
);
