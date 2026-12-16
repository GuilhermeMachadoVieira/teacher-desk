-- Um único snapshot das perguntas atuais, dos participantes e das respostas.
CREATE FUNCTION public.td_diagnostico_sessao(p_sessao uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
WITH sessao AS (
  SELECT s.id, s.nome_sessao, q.id AS quiz_id, q.titulo
  FROM public."QuizSession" s JOIN public."Quiz" q ON q.id = s.quiz_id
  WHERE s.id = p_sessao AND s.user_id = auth.uid() AND q.user_id = auth.uid()
), participantes AS (
  SELECT p.id, p.nome FROM public."Participante" p JOIN sessao s
    ON p.quiz_session_id = s.id AND p.quiz_id = s.quiz_id
), perguntas AS (
  SELECT p.id, p.texto FROM public."Pergunta" p JOIN sessao s ON p.quiz_id = s.quiz_id
), respostas AS (
  SELECT r.participante_id, r.pergunta_id, r.correta, r.opcao_id
  FROM public."Resposta" r JOIN participantes p ON p.id = r.participante_id
  JOIN perguntas g ON g.id = r.pergunta_id
), progresso AS (
  SELECT p.id, p.nome, count(r.pergunta_id) AS respondidas
  FROM participantes p LEFT JOIN respostas r ON r.participante_id = p.id GROUP BY p.id, p.nome
), erros AS (
  SELECT r.pergunta_id, o.id, o.texto, count(*) AS escolhas
  FROM respostas r JOIN public."OpcaoPergunta" o ON o.id = r.opcao_id AND o.pergunta_id = r.pergunta_id
  WHERE r.correta IS FALSE GROUP BY r.pergunta_id, o.id, o.texto
), itens AS (
  SELECT g.id, g.texto, count(r.pergunta_id) AS respostas, count(r.correta) AS corrigidas,
    count(*) FILTER (WHERE r.correta) AS acertos,
    (SELECT coalesce(jsonb_agg(jsonb_build_object('texto', e.texto, 'escolhas', e.escolhas) ORDER BY e.texto, e.id), '[]')
     FROM erros e WHERE e.pergunta_id = g.id AND e.escolhas =
       (SELECT max(e2.escolhas) FROM erros e2 WHERE e2.pergunta_id = g.id)) AS frequentes
  FROM perguntas g LEFT JOIN respostas r ON r.pergunta_id = g.id GROUP BY g.id, g.texto
)
SELECT jsonb_build_object('titulo', s.titulo, 'sessao', s.nome_sessao,
  'pessoas', (SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.nome,p.id), '[]') FROM progresso p),
  'perguntas', (SELECT coalesce(jsonb_agg(to_jsonb(i) ORDER BY i.id), '[]') FROM itens i))
FROM sessao s;
$$;

REVOKE ALL ON FUNCTION public.td_diagnostico_sessao(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.td_diagnostico_sessao(uuid) TO authenticated;
