-- Permite que professores autenticados gerenciem tutoriais não fixos.
-- Tutoriais marcados como fixo continuam somente leitura para usuários comuns.

GRANT INSERT, UPDATE, DELETE ON public.tutoriais TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.tutoriais_id_seq TO authenticated;

DROP POLICY IF EXISTS insert_tutorial ON public.tutoriais;
DROP POLICY IF EXISTS update_tutorial ON public.tutoriais;
DROP POLICY IF EXISTS delete_tutorial ON public.tutoriais;

CREATE POLICY insert_tutorial ON public.tutoriais
  FOR INSERT TO authenticated
  WITH CHECK (coalesce(fixo, false) = false);

CREATE POLICY update_tutorial ON public.tutoriais
  FOR UPDATE TO authenticated
  USING (coalesce(fixo, false) = false)
  WITH CHECK (coalesce(fixo, false) = false);

CREATE POLICY delete_tutorial ON public.tutoriais
  FOR DELETE TO authenticated
  USING (coalesce(fixo, false) = false);
