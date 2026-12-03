CREATE TABLE application_results (
  application_id text PRIMARY KEY REFERENCES interview_assessments(application_id),
  decision text NOT NULL CHECK (decision IN ('Pass', 'Fail')),
  published_at text
);
