CREATE TABLE teacherdesk.subject(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), teacher_id uuid NOT NULL,name text NOT NULL,UNIQUE(teacher_id,name));
CREATE TABLE teacherdesk.class_group(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),subject_id uuid NOT NULL REFERENCES teacherdesk.subject,name text NOT NULL,UNIQUE(subject_id,name));
