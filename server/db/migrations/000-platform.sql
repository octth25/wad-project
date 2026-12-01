CREATE TABLE seed_profiles (
  component text PRIMARY KEY,
  profile text NOT NULL CHECK (profile IN ('standard', 'first-run'))
);
