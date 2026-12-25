-- Database schema for Dr. B. R. Ambedkar Open Unit, Washim
-- This table is also created automatically on the first API call if it does not exist.

CREATE TABLE IF NOT EXISTS applications (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(90) NOT NULL,
  phone VARCHAR(10) NOT NULL,
  agegroup VARCHAR(40) NOT NULL,
  place VARCHAR(100) NOT NULL DEFAULT '',
  interest VARCHAR(60) NOT NULL,
  training VARCHAR(20) NOT NULL DEFAULT 'नाही',
  note VARCHAR(500) NOT NULL DEFAULT '',
  status VARCHAR(30) NOT NULL DEFAULT 'प्रलंबित',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications(created_at DESC);
