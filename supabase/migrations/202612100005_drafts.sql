CREATE TABLE teacherdesk.draft(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), teacher_id uuid NOT NULL,title text NOT NULL,body text NOT NULL);
ALTER TABLE teacherdesk.quiz ADD COLUMN draft_id uuid REFERENCES teacherdesk.draft;
