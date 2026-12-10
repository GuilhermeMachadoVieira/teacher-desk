CREATE TABLE teacherdesk.teacher_profile (
  id uuid PRIMARY KEY,
  display_name text NOT NULL CHECK (length(trim(display_name)) BETWEEN 1 AND 80)
);
REVOKE ALL ON teacherdesk.teacher_profile FROM PUBLIC;
