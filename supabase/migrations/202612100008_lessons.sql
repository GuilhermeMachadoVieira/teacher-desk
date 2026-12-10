CREATE TABLE teacherdesk.lesson(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),group_id uuid NOT NULL REFERENCES teacherdesk.class_group,day date NOT NULL,plan text NOT NULL,journal text NOT NULL DEFAULT '');
CREATE INDEX lesson_calendar ON teacherdesk.lesson(group_id,day);
