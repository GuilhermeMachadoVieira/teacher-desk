ALTER TABLE teacherdesk.session ADD COLUMN group_id uuid REFERENCES teacherdesk.class_group;
ALTER TABLE teacherdesk.attempt ADD COLUMN credential text UNIQUE;
