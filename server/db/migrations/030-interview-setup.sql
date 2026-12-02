CREATE TABLE interview_windows (
  id text PRIMARY KEY,
  starts_at text NOT NULL CHECK (starts_at ~ '^(?:[01]\d|2[0-3]):[0-5]\d$'),
  ends_at text NOT NULL CHECK (ends_at ~ '^(?:[01]\d|2[0-3]):[0-5]\d$' AND ends_at > starts_at),
  sort_order integer NOT NULL UNIQUE CHECK (sort_order > 0)
);

CREATE TABLE interview_rooms (
  id text PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE interview_room_windows (
  room_id text NOT NULL REFERENCES interview_rooms(id) ON DELETE CASCADE,
  window_id text NOT NULL REFERENCES interview_windows(id),
  PRIMARY KEY (room_id, window_id)
);

CREATE TABLE interview_setups (
  campaign_id text PRIMARY KEY REFERENCES campaign_state(id),
  interview_date date NOT NULL,
  starts_at text NOT NULL CHECK (starts_at ~ '^(?:[01]\d|2[0-3]):[0-5]\d$'),
  ends_at text NOT NULL CHECK (ends_at ~ '^(?:[01]\d|2[0-3]):[0-5]\d$' AND ends_at > starts_at),
  duration integer NOT NULL CHECK (duration IN (15, 20, 30))
);

CREATE TABLE interview_setup_rooms (
  campaign_id text NOT NULL REFERENCES interview_setups(campaign_id) ON DELETE CASCADE,
  room_id text NOT NULL REFERENCES interview_rooms(id),
  sort_order integer NOT NULL DEFAULT 0,
  PRIMARY KEY (campaign_id, room_id)
);

CREATE TABLE interview_setup_interviewers (
  campaign_id text NOT NULL REFERENCES interview_setups(campaign_id) ON DELETE CASCADE,
  interviewer_id text NOT NULL REFERENCES users(id),
  sort_order integer NOT NULL DEFAULT 0,
  PRIMARY KEY (campaign_id, interviewer_id)
);

CREATE TABLE interview_setup_interviewer_positions (
  campaign_id text NOT NULL,
  interviewer_id text NOT NULL,
  position_id text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  PRIMARY KEY (campaign_id, interviewer_id, position_id),
  FOREIGN KEY (campaign_id, interviewer_id)
    REFERENCES interview_setup_interviewers(campaign_id, interviewer_id) ON DELETE CASCADE,
  FOREIGN KEY (campaign_id, position_id)
    REFERENCES campaign_positions(campaign_id, id) ON DELETE CASCADE
);

CREATE TABLE interview_setup_interviewer_windows (
  campaign_id text NOT NULL,
  interviewer_id text NOT NULL,
  window_id text NOT NULL REFERENCES interview_windows(id),
  sort_order integer NOT NULL DEFAULT 0,
  PRIMARY KEY (campaign_id, interviewer_id, window_id),
  FOREIGN KEY (campaign_id, interviewer_id)
    REFERENCES interview_setup_interviewers(campaign_id, interviewer_id) ON DELETE CASCADE
);
