-- Uso exclusivo do backend, após validar a identidade do participante.
CREATE FUNCTION teacherdesk.submit_attempt(target uuid, answers jsonb)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  attempt teacherdesk.attempt%ROWTYPE;
  previous jsonb;
  closed timestamptz;
  expected integer;
BEGIN
  SELECT * INTO STRICT attempt FROM teacherdesk.attempt WHERE id = target FOR UPDATE;
  SELECT closed_at INTO STRICT closed FROM teacherdesk.session WHERE id = attempt.session_id FOR SHARE;
  IF attempt.submitted_at IS NOT NULL THEN
    SELECT jsonb_object_agg(question_id::text, choice_id::text) INTO previous
      FROM teacherdesk.answer WHERE attempt_id = target;
    IF previous = answers THEN RETURN; END IF;
    RAISE EXCEPTION 'Tentativa já entregue';
  END IF;
  IF closed IS NOT NULL THEN RAISE EXCEPTION 'Sessão encerrada'; END IF;
  SELECT count(*) INTO expected FROM teacherdesk.question WHERE quiz_id = attempt.quiz_id;
  IF answers IS NULL OR jsonb_typeof(answers) <> 'object' THEN RAISE EXCEPTION 'Formato inválido'; END IF;
  IF expected = 0 OR (SELECT count(*) FROM jsonb_object_keys(answers)) <> expected THEN
    RAISE EXCEPTION 'Responda todas as perguntas';
  END IF;
  INSERT INTO teacherdesk.answer (attempt_id, quiz_id, question_id, choice_id)
    SELECT target, attempt.quiz_id, key::uuid, value::uuid FROM jsonb_each_text(answers);
  UPDATE teacherdesk.attempt SET submitted_at = now() WHERE id = target;
END;
$$;
REVOKE ALL ON FUNCTION teacherdesk.submit_attempt(uuid, jsonb) FROM PUBLIC;
