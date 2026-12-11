ALTER TABLE public."Participante" ADD COLUMN chave_hash bytea;

CREATE FUNCTION public.td_quiz(p_quiz uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT jsonb_build_object('id',q.id,'titulo',q.titulo,'perguntas',coalesce((
 SELECT jsonb_agg(jsonb_build_object('id',p.id,'texto',p.texto,'opcoes',coalesce((
 SELECT jsonb_agg(jsonb_build_object('id',o.id,'texto',o.texto) order by o.id)
 FROM public."OpcaoPergunta" o WHERE o.pergunta_id=p.id),'[]'::jsonb)) order by p.id)
 FROM public."Pergunta" p WHERE p.quiz_id=q.id),'[]'::jsonb))
 FROM public."Quiz" q WHERE q.id=p_quiz;
$$;

CREATE FUNCTION public.td_sessao(p_quiz uuid,p_sessao uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT jsonb_build_object('id',s.id,'nome_sessao',s.nome_sessao,'created_at',s.created_at)
 FROM public."QuizSession" s WHERE s.id=p_sessao AND s.quiz_id=p_quiz;
$$;

CREATE FUNCTION public.td_iniciar(p_quiz uuid,p_sessao uuid,p_nome text,p_ra text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE chave uuid := gen_random_uuid();
BEGIN
 IF p_nome IS NULL OR p_ra IS NULL OR length(trim(p_nome)) NOT BETWEEN 1 AND 160 OR length(trim(p_ra)) NOT BETWEEN 1 AND 80 THEN RAISE EXCEPTION 'Identificação inválida'; END IF;
 IF p_sessao IS NOT NULL AND public.td_sessao(p_quiz,p_sessao) IS NULL THEN RAISE EXCEPTION 'Sessão inválida'; END IF;
 INSERT INTO public."Participante"(quiz_id,quiz_session_id,nome,ra,chave_hash)
 VALUES(p_quiz,p_sessao,trim(p_nome),trim(p_ra),sha256(convert_to(chave::text,'UTF8')));
 RETURN chave;
END;
$$;

CREATE UNIQUE INDEX td_participante_chave ON public."Participante"(chave_hash);

CREATE FUNCTION public.td_responder(p_chave uuid,p_pergunta uuid,p_opcao uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE aluno public."Participante"; marcada uuid; certa boolean; inicio timestamptz; fim timestamptz := clock_timestamp();
BEGIN
 SELECT * INTO STRICT aluno FROM public."Participante" WHERE chave_hash=sha256(convert_to(p_chave::text,'UTF8')) FOR UPDATE;
 SELECT r.opcao_id INTO marcada FROM public."Resposta" r WHERE r.participante_id=aluno.id AND r.pergunta_id=p_pergunta;
 IF marcada IS NOT NULL AND marcada<>p_opcao THEN RAISE EXCEPTION 'Pergunta já respondida'; END IF;
 SELECT o.correta INTO STRICT certa FROM public."OpcaoPergunta" o JOIN public."Pergunta" p ON p.id=o.pergunta_id WHERE p.id=p_pergunta AND p.quiz_id=aluno.quiz_id AND o.id=p_opcao;
 IF marcada IS NULL THEN
 SELECT coalesce(max(r.respondido_em),aluno.created_at) INTO inicio FROM public."Resposta" r WHERE r.participante_id=aluno.id;
 INSERT INTO public."Resposta"(participante_id,pergunta_id,opcao_id,correta,iniciada_em,respondido_em) VALUES(aluno.id,p_pergunta,p_opcao,certa,inicio,fim);
 UPDATE public."Participante" SET tempo_total_ms=least(2147483647,greatest(0,extract(epoch from (fim-aluno.created_at))*1000))::integer WHERE id=aluno.id;
 END IF;
 RETURN jsonb_build_object('correta',certa,'corretas',(SELECT jsonb_agg(id) FROM public."OpcaoPergunta" WHERE pergunta_id=p_pergunta AND correta));
END;
$$;

CREATE FUNCTION public.td_finalizar(p_chave uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE aluno public."Participante"; acertos integer; total integer; pontos integer;
BEGIN
 SELECT * INTO STRICT aluno FROM public."Participante" WHERE chave_hash=sha256(convert_to(p_chave::text,'UTF8')) FOR UPDATE;
 SELECT count(*) FILTER (WHERE correta),count(*) INTO acertos,total FROM public."Resposta" WHERE participante_id=aluno.id;
 IF total<>(SELECT count(*) FROM public."Pergunta" WHERE quiz_id=aluno.quiz_id) THEN RAISE EXCEPTION 'Quiz incompleto'; END IF;
 pontos:=round(acertos*1000.0/greatest(1,aluno.tempo_total_ms/1000.0));
 UPDATE public."Participante" SET score=pontos WHERE id=aluno.id;
 RETURN jsonb_build_object('acertos',acertos,'score',pontos);
END;
$$;
