CREATE FUNCTION public.td_enquete(p_id uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_build_object('pergunta',e.pergunta,'opcoes',coalesce((SELECT jsonb_agg(jsonb_build_object('id',o.id,'texto',o.texto,'votos',(SELECT count(*) FROM public.respostas_enquete r WHERE r.opcao_id=o.id)) ORDER BY o.id) FROM public.opcoes_enquete o WHERE o.enquete_id=e.id),'[]'::jsonb)) FROM public.enquetes e WHERE e.id=p_id AND e.ativa;
$$;
CREATE FUNCTION public.td_votar(p_id uuid,p_opcao uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM 1 FROM public.enquetes WHERE id=p_id AND ativa FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Enquete inativa'; END IF;
 INSERT INTO public.respostas_enquete(enquete_id,opcao_id) SELECT p_id,id FROM public.opcoes_enquete WHERE enquete_id=p_id AND id=p_opcao;
 IF NOT FOUND THEN RAISE EXCEPTION 'Opção inválida'; END IF;
END;
$$;
CREATE FUNCTION public.td_bibliografia(p_disciplina uuid DEFAULT NULL)
RETURNS TABLE(id integer,titulo varchar,link text,created_at timestamptz,disciplina_id uuid,nome_professor text,"Disciplina" jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT b.id,b.titulo,b.link,b.created_at,b.disciplina_id,b.nome_professor,jsonb_build_object('id',d.id,'nome',d.nome)
 FROM public."Bibliografia" b LEFT JOIN public."Disciplina" d ON d.id=b.disciplina_id
 WHERE p_disciplina IS NULL OR b.disciplina_id=p_disciplina ORDER BY b.created_at DESC;
$$;
