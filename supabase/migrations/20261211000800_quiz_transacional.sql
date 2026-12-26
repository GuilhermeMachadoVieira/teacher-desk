-- Salva/atualiza quiz, perguntas e opções em uma única transação.
-- Mantém SECURITY INVOKER para que as policies de RLS continuem valendo.

CREATE OR REPLACE FUNCTION public.td_salvar_quiz(
  p_titulo text,
  p_disciplina uuid,
  p_perguntas jsonb
) RETURNS uuid
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_quiz uuid;
  v_pergunta uuid;
  v_q jsonb;
  v_idx int;
  v_qtd int;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  IF p_titulo IS NULL OR length(trim(p_titulo)) = 0 THEN
    RAISE EXCEPTION 'Título obrigatório';
  END IF;

  IF p_perguntas IS NULL OR jsonb_typeof(p_perguntas) <> 'array' OR jsonb_array_length(p_perguntas) = 0 THEN
    RAISE EXCEPTION 'Perguntas obrigatórias';
  END IF;

  INSERT INTO public."Quiz"(titulo, disciplina_id, user_id)
  VALUES (trim(p_titulo), p_disciplina, v_uid)
  RETURNING id INTO v_quiz;

  FOR v_q IN SELECT value FROM jsonb_array_elements(p_perguntas) LOOP
    IF coalesce(trim(v_q->>'text'), '') = '' THEN
      RAISE EXCEPTION 'Pergunta sem texto';
    END IF;

    IF v_q->'options' IS NULL
       OR jsonb_typeof(v_q->'options') <> 'array'
       OR jsonb_array_length(v_q->'options') < 2 THEN
      RAISE EXCEPTION 'Cada pergunta precisa de pelo menos duas opções';
    END IF;

    v_qtd := jsonb_array_length(v_q->'options');
    v_idx := coalesce((v_q->>'correctAnswer')::int, 0);

    IF v_idx < 0 OR v_idx >= v_qtd THEN
      RAISE EXCEPTION 'Resposta correta inválida';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM jsonb_array_elements(v_q->'options') AS opt(value)
      WHERE coalesce(trim(opt.value #>> '{}'), '') = ''
    ) THEN
      RAISE EXCEPTION 'Opção vazia';
    END IF;

    INSERT INTO public."Pergunta"(texto, quiz_id)
    VALUES (trim(v_q->>'text'), v_quiz)
    RETURNING id INTO v_pergunta;

    INSERT INTO public."OpcaoPergunta"(texto, correta, pergunta_id)
    SELECT trim(opt.value #>> '{}'), ((opt.ordinality - 1) = v_idx), v_pergunta
    FROM jsonb_array_elements(v_q->'options') WITH ORDINALITY AS opt(value, ordinality);
  END LOOP;

  RETURN v_quiz;
END;
$$;

CREATE OR REPLACE FUNCTION public.td_atualizar_quiz(
  p_quiz uuid,
  p_titulo text,
  p_disciplina uuid,
  p_perguntas jsonb
) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_pergunta uuid;
  v_q jsonb;
  v_idx int;
  v_qtd int;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  IF p_titulo IS NULL OR length(trim(p_titulo)) = 0 THEN
    RAISE EXCEPTION 'Título obrigatório';
  END IF;

  IF p_perguntas IS NULL OR jsonb_typeof(p_perguntas) <> 'array' OR jsonb_array_length(p_perguntas) = 0 THEN
    RAISE EXCEPTION 'Perguntas obrigatórias';
  END IF;

  UPDATE public."Quiz"
  SET titulo = trim(p_titulo), disciplina_id = p_disciplina
  WHERE id = p_quiz AND user_id = v_uid;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz não encontrado ou sem permissão';
  END IF;

  DELETE FROM public."OpcaoPergunta"
  WHERE pergunta_id IN (SELECT id FROM public."Pergunta" WHERE quiz_id = p_quiz);

  DELETE FROM public."Pergunta" WHERE quiz_id = p_quiz;

  FOR v_q IN SELECT value FROM jsonb_array_elements(p_perguntas) LOOP
    IF coalesce(trim(v_q->>'text'), '') = '' THEN
      RAISE EXCEPTION 'Pergunta sem texto';
    END IF;

    IF v_q->'options' IS NULL
       OR jsonb_typeof(v_q->'options') <> 'array'
       OR jsonb_array_length(v_q->'options') < 2 THEN
      RAISE EXCEPTION 'Cada pergunta precisa de pelo menos duas opções';
    END IF;

    v_qtd := jsonb_array_length(v_q->'options');
    v_idx := coalesce((v_q->>'correctAnswer')::int, 0);

    IF v_idx < 0 OR v_idx >= v_qtd THEN
      RAISE EXCEPTION 'Resposta correta inválida';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM jsonb_array_elements(v_q->'options') AS opt(value)
      WHERE coalesce(trim(opt.value #>> '{}'), '') = ''
    ) THEN
      RAISE EXCEPTION 'Opção vazia';
    END IF;

    INSERT INTO public."Pergunta"(texto, quiz_id)
    VALUES (trim(v_q->>'text'), p_quiz)
    RETURNING id INTO v_pergunta;

    INSERT INTO public."OpcaoPergunta"(texto, correta, pergunta_id)
    SELECT trim(opt.value #>> '{}'), ((opt.ordinality - 1) = v_idx), v_pergunta
    FROM jsonb_array_elements(v_q->'options') WITH ORDINALITY AS opt(value, ordinality);
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.td_salvar_quiz(text, uuid, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.td_atualizar_quiz(uuid, text, uuid, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.td_salvar_quiz(text, uuid, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.td_atualizar_quiz(uuid, text, uuid, jsonb) TO authenticated;
