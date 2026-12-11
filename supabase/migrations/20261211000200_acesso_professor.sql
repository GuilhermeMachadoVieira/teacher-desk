ALTER TABLE public."AvatarUsers" ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE public."Bibliografia" ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE public."CriadasDisciplina" ALTER COLUMN "usuarioId" SET DEFAULT auth.uid();

ALTER TABLE public."Disciplina" ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE public."Evento" ALTER COLUMN "usuarioId" SET DEFAULT auth.uid();

ALTER TABLE public."Modelo" ALTER COLUMN "usuarioId" SET DEFAULT auth.uid();

ALTER TABLE public."PlanoAula" ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE public."Quiz" ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE public."QuizSession" ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE public.enquetes ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE public.metas ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE public.tarefas ALTER COLUMN user_id SET DEFAULT auth.uid();

CREATE POLICY parent_access ON public."Quiz" AS RESTRICTIVE TO authenticated USING (disciplina_id IS NULL OR EXISTS (SELECT 1 FROM public."Disciplina" parent WHERE parent.id = "Quiz".disciplina_id)) WITH CHECK (disciplina_id IS NULL OR EXISTS (SELECT 1 FROM public."Disciplina" parent WHERE parent.id = "Quiz".disciplina_id));

CREATE POLICY parent_access ON public."Bibliografia" AS RESTRICTIVE TO authenticated USING (disciplina_id IS NULL OR EXISTS (SELECT 1 FROM public."Disciplina" parent WHERE parent.id = "Bibliografia".disciplina_id)) WITH CHECK (disciplina_id IS NULL OR EXISTS (SELECT 1 FROM public."Disciplina" parent WHERE parent.id = "Bibliografia".disciplina_id));

CREATE POLICY parent_access ON public."PlanoAula" AS RESTRICTIVE TO authenticated USING (EXISTS (SELECT 1 FROM public."Disciplina" parent WHERE parent.id = "PlanoAula".disciplina_id)) WITH CHECK (EXISTS (SELECT 1 FROM public."Disciplina" parent WHERE parent.id = "PlanoAula".disciplina_id));

CREATE POLICY parent_access ON public."CriadasDisciplina" AS RESTRICTIVE TO authenticated USING (EXISTS (SELECT 1 FROM public."Disciplina" parent WHERE parent.id = "CriadasDisciplina"."disciplinaId")) WITH CHECK (EXISTS (SELECT 1 FROM public."Disciplina" parent WHERE parent.id = "CriadasDisciplina"."disciplinaId"));

CREATE POLICY parent_access ON public."QuizSession" AS RESTRICTIVE TO authenticated USING (EXISTS (SELECT 1 FROM public."Quiz" parent WHERE parent.id = "QuizSession".quiz_id)) WITH CHECK (EXISTS (SELECT 1 FROM public."Quiz" parent WHERE parent.id = "QuizSession".quiz_id));

CREATE POLICY parent_access ON public."Pergunta" TO authenticated USING (EXISTS (SELECT 1 FROM public."Quiz" parent WHERE parent.id = "Pergunta".quiz_id)) WITH CHECK (EXISTS (SELECT 1 FROM public."Quiz" parent WHERE parent.id = "Pergunta".quiz_id));

CREATE POLICY parent_access ON public."OpcaoPergunta" TO authenticated USING (EXISTS (SELECT 1 FROM public."Pergunta" parent WHERE parent.id = "OpcaoPergunta".pergunta_id)) WITH CHECK (EXISTS (SELECT 1 FROM public."Pergunta" parent WHERE parent.id = "OpcaoPergunta".pergunta_id));

CREATE POLICY parent_access ON public."RegistroAula" TO authenticated USING (EXISTS (SELECT 1 FROM public."PlanoAula" parent WHERE parent.id = "RegistroAula".plano_aula_id)) WITH CHECK (EXISTS (SELECT 1 FROM public."PlanoAula" parent WHERE parent.id = "RegistroAula".plano_aula_id));

CREATE POLICY parent_access ON public."opcoes_enquete" TO authenticated USING (EXISTS (SELECT 1 FROM public."enquetes" parent WHERE parent.id = "opcoes_enquete".enquete_id)) WITH CHECK (EXISTS (SELECT 1 FROM public."enquetes" parent WHERE parent.id = "opcoes_enquete".enquete_id));

CREATE POLICY parent_access ON public."Participante" TO authenticated USING (EXISTS (SELECT 1 FROM public."Quiz" parent WHERE parent.id = "Participante".quiz_id)) WITH CHECK (EXISTS (SELECT 1 FROM public."Quiz" parent WHERE parent.id = "Participante".quiz_id));

CREATE POLICY parent_access ON public."Resposta" TO authenticated USING (EXISTS (SELECT 1 FROM public."Participante" parent WHERE parent.id = "Resposta".participante_id)) WITH CHECK (EXISTS (SELECT 1 FROM public."Participante" parent WHERE parent.id = "Resposta".participante_id));

CREATE POLICY parent_access ON public."respostas_enquete" TO authenticated USING (EXISTS (SELECT 1 FROM public."enquetes" parent WHERE parent.id = "respostas_enquete".enquete_id)) WITH CHECK (EXISTS (SELECT 1 FROM public."enquetes" parent WHERE parent.id = "respostas_enquete".enquete_id));

CREATE POLICY read_tutorial ON public.tutoriais FOR SELECT TO authenticated USING (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public."AvatarUsers" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public."Bibliografia" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public."CriadasDisciplina" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public."Disciplina" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public."Evento" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public."Modelo" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public."OpcaoPergunta" TO authenticated;

GRANT SELECT ON public."Participante" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public."Pergunta" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public."PlanoAula" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public."Quiz" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public."QuizSession" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public."RegistroAula" TO authenticated;

GRANT SELECT ON public."Resposta" TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.enquetes TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.metas TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.opcoes_enquete TO authenticated;

GRANT SELECT ON public.respostas_enquete TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tarefas TO authenticated;

GRANT SELECT ON public.tutoriais TO authenticated;

GRANT SELECT ON public.dashboard_resumo, public.vw_desempenho_por_disciplina_usuario TO authenticated;

GRANT USAGE ON SEQUENCE public."Bibliografia_id_seq", public."AvatarUsers_id_seq" TO authenticated;
