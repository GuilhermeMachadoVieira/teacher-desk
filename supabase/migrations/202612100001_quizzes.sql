CREATE SCHEMA teacherdesk;
REVOKE ALL ON SCHEMA teacherdesk FROM PUBLIC;

CREATE TABLE teacherdesk.quiz (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL,
  title text NOT NULL CHECK (length(trim(title)) > 0)
);
CREATE INDEX quiz_teacher ON teacherdesk.quiz(teacher_id);

CREATE TABLE teacherdesk.question (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid NOT NULL REFERENCES teacherdesk.quiz,
  position integer NOT NULL CHECK (position > 0),
  prompt text NOT NULL CHECK (length(trim(prompt)) > 0),
  UNIQUE (quiz_id, position),
  UNIQUE (quiz_id, id)
);
CREATE TABLE teacherdesk.choice (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES teacherdesk.question,
  position integer NOT NULL CHECK (position > 0),
  label text NOT NULL CHECK (length(trim(label)) > 0),
  UNIQUE (question_id, position),
  UNIQUE (question_id, id)
);
CREATE TABLE teacherdesk.answer_key (
  question_id uuid PRIMARY KEY REFERENCES teacherdesk.question,
  choice_id uuid NOT NULL,
  FOREIGN KEY (question_id, choice_id) REFERENCES teacherdesk.choice(question_id, id)
);
CREATE TABLE teacherdesk.session (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid NOT NULL REFERENCES teacherdesk.quiz,
  opened_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz CHECK (closed_at >= opened_at),
  UNIQUE (id, quiz_id)
);
CREATE TABLE teacherdesk.attempt (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  alias text NOT NULL CHECK (length(trim(alias)) BETWEEN 1 AND 80),
  submitted_at timestamptz,
  FOREIGN KEY (session_id, quiz_id) REFERENCES teacherdesk.session(id, quiz_id),
  UNIQUE (id, quiz_id)
);
CREATE TABLE teacherdesk.answer (
  attempt_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  question_id uuid NOT NULL,
  choice_id uuid NOT NULL,
  PRIMARY KEY (attempt_id, question_id),
  FOREIGN KEY (attempt_id, quiz_id) REFERENCES teacherdesk.attempt(id, quiz_id),
  FOREIGN KEY (quiz_id, question_id) REFERENCES teacherdesk.question(quiz_id, id),
  FOREIGN KEY (question_id, choice_id) REFERENCES teacherdesk.choice(question_id, id)
);
CREATE VIEW teacherdesk.results AS
SELECT a.id AS attempt_id, a.session_id, q.teacher_id, a.alias,
       count(ans.question_id) AS answered,
       count(*) FILTER (WHERE ans.choice_id = k.choice_id) AS correct
FROM teacherdesk.attempt a
JOIN teacherdesk.quiz q ON q.id = a.quiz_id
LEFT JOIN teacherdesk.answer ans ON ans.attempt_id = a.id
LEFT JOIN teacherdesk.answer_key k ON k.question_id = ans.question_id
WHERE a.submitted_at IS NOT NULL
GROUP BY a.id, q.teacher_id;
