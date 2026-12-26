-- Impede voto duplicado por votante em uma mesma enquete.
-- O identificador do votante é um cookie httpOnly gerado no servidor.

ALTER TABLE public.respostas_enquete
  ADD COLUMN IF NOT EXISTS voter_id uuid;

CREATE UNIQUE INDEX IF NOT EXISTS td_resposta_enquete_voter_unico
  ON public.respostas_enquete (enquete_id, voter_id)
  WHERE voter_id IS NOT NULL;

DROP FUNCTION IF EXISTS public.td_enquete(uuid);
DROP FUNCTION IF EXISTS public.td_votar(uuid, uuid);

CREATE FUNCTION public.td_enquete(p_id uuid, p_voter uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object(
    'pergunta', e.pergunta,
    'ja_votou', (
      p_voter IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.respostas_enquete r
        WHERE r.enquete_id = e.id AND r.voter_id = p_voter
      )
    ),
    'opcao_votada', (
      SELECT r.opcao_id FROM public.respostas_enquete r
      WHERE r.enquete_id = e.id AND r.voter_id = p_voter
      LIMIT 1
    ),
    'opcoes', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'id', o.id,
        'texto', o.texto,
        'votos', (SELECT count(*) FROM public.respostas_enquete r WHERE r.opcao_id = o.id)
      ) ORDER BY o.id)
      FROM public.opcoes_enquete o
      WHERE o.enquete_id = e.id
    ), '[]'::jsonb)
  )
  FROM public.enquetes e
  WHERE e.id = p_id AND e.ativa;
$$;

CREATE FUNCTION public.td_votar(p_id uuid, p_opcao uuid, p_voter uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF p_voter IS NULL THEN
    RAISE EXCEPTION 'Identificação do votante ausente';
  END IF;

  PERFORM 1 FROM public.enquetes WHERE id = p_id AND ativa FOR SHARE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Enquete inativa';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.respostas_enquete WHERE enquete_id = p_id AND voter_id = p_voter
  ) THEN
    RAISE EXCEPTION 'Você já votou nesta enquete';
  END IF;

  INSERT INTO public.respostas_enquete(enquete_id, opcao_id, voter_id)
  SELECT p_id, id, p_voter
  FROM public.opcoes_enquete
  WHERE enquete_id = p_id AND id = p_opcao;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Opção inválida';
  END IF;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'Você já votou nesta enquete';
END;
$$;

GRANT EXECUTE ON FUNCTION public.td_enquete(uuid, uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.td_votar(uuid, uuid, uuid) TO anon, authenticated;
