CREATE TABLE interview_assessments (
  application_id text PRIMARY KEY,
  interviewer_id text NOT NULL REFERENCES users(id),
  score integer NOT NULL CHECK (score BETWEEN 1 AND 5),
  feedback text NOT NULL CHECK (length(btrim(feedback)) BETWEEN 1 AND 2000),
  submitted_at text NOT NULL,
  FOREIGN KEY (application_id, interviewer_id)
    REFERENCES confirmed_interviews(application_id, interviewer_id)
);
