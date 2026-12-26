-- Permite cadastrar e editar eventos com datas passadas (ex.: registro de eventos já ocorridos).
ALTER TABLE public."Evento"
  DROP CONSTRAINT IF EXISTS evento_data_check;
