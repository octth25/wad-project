CREATE TABLE interview_schedules (
  campaign_id text PRIMARY KEY REFERENCES campaign_state(id),
  status text NOT NULL CHECK (status IN ('Draft', 'Confirmed')),
  interview_date date NOT NULL,
  starts_at text NOT NULL CHECK (starts_at ~ '^(?:[01]\d|2[0-3]):[0-5]\d$'),
  ends_at text NOT NULL CHECK (ends_at ~ '^(?:[01]\d|2[0-3]):[0-5]\d$' AND ends_at > starts_at),
  duration integer NOT NULL CHECK (duration IN (15, 20, 30)),
  saved boolean NOT NULL DEFAULT false,
  confirmed_at text
);

CREATE TABLE schedule_assignments (
  campaign_id text NOT NULL REFERENCES interview_schedules(campaign_id) ON DELETE CASCADE,
  application_id text NOT NULL REFERENCES applications(id),
  interviewer_id text REFERENCES users(id),
  room_id text REFERENCES interview_rooms(id),
  starts_at text CHECK (starts_at IS NULL OR starts_at ~ '^(?:[01]\d|2[0-3]):[0-5]\d$'),
  ends_at text CHECK (ends_at IS NULL OR ends_at ~ '^(?:[01]\d|2[0-3]):[0-5]\d$'),
  unassigned_reason text,
  PRIMARY KEY (campaign_id, application_id),
  CHECK (
    (interviewer_id IS NULL AND room_id IS NULL AND starts_at IS NULL AND ends_at IS NULL)
    OR (interviewer_id IS NOT NULL AND room_id IS NOT NULL AND starts_at IS NOT NULL AND ends_at IS NOT NULL AND ends_at > starts_at)
  )
);

CREATE INDEX idx_schedule_assignments_campaign_slot
  ON schedule_assignments (campaign_id, starts_at, ends_at);

CREATE TABLE confirmed_interviews (
  application_id text PRIMARY KEY REFERENCES applications(id),
  campaign_id text NOT NULL REFERENCES interview_schedules(campaign_id),
  interviewer_id text NOT NULL REFERENCES users(id),
  room_id text NOT NULL REFERENCES interview_rooms(id),
  interview_date date NOT NULL,
  starts_at text NOT NULL CHECK (starts_at ~ '^(?:[01]\d|2[0-3]):[0-5]\d$'),
  ends_at text NOT NULL CHECK (ends_at ~ '^(?:[01]\d|2[0-3]):[0-5]\d$' AND ends_at > starts_at),
  position_id text NOT NULL,
  position_title text NOT NULL,
  applicant_name text NOT NULL,
  interviewer_name text NOT NULL,
  room_name text NOT NULL,
  UNIQUE (application_id, interviewer_id)
);

CREATE INDEX idx_confirmed_interviews_interviewer
  ON confirmed_interviews (interviewer_id, starts_at, application_id);

CREATE INDEX idx_confirmed_interviews_campaign
  ON confirmed_interviews (campaign_id, application_id);
