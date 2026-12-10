CREATE TABLE teacherdesk.poll(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),teacher_id uuid NOT NULL,title text NOT NULL,options text[] NOT NULL,visible boolean NOT NULL,closed boolean NOT NULL DEFAULT false);
CREATE TABLE teacherdesk.vote(poll_id uuid NOT NULL REFERENCES teacherdesk.poll,voter text NOT NULL,choice integer NOT NULL,PRIMARY KEY(poll_id,voter));
