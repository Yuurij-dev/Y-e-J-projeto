-- =============================================================================
-- Nosso Mundinho — Armazenamento
-- Um único bucket PRIVADO. Arquivos só são lidos por URLs assinadas temporárias.
--
-- Caminho: {couple_id}/{área}/{id do registro}/{arquivo}
--   couple, memories, dreams, places  → compartilhados pelos dois
--   avatars/{user_id}                 → os dois leem, só o dono altera
--   letters/{letter_id}               → seguem a visibilidade da carta
--   capsules/{capsule_id}             → selados até a data de abertura
--                                       (inclusive para quem criou a cápsula)
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'mundinho', 'mundinho', false, 52428800, -- 50 MiB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif',
        'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Decide o acesso a um arquivo. SECURITY DEFINER porque precisa consultar cartas
-- e cápsulas; toda consulta é escopada a auth.uid() e ao espaço de quem chama.
create or replace function private.can_access_media(p_name text, p_action text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_couple_id uuid := private.current_couple_id();
  v_parts text[] := string_to_array(p_name, '/');
  v_area text := v_parts[2];
  v_record uuid;
begin
  if v_uid is null or v_couple_id is null
     or array_length(v_parts, 1) <> 4
     or v_parts[1] <> v_couple_id::text
     or v_parts[4] = ''
     or v_parts[3] !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;

  v_record := v_parts[3]::uuid;

  case v_area
    when 'couple', 'memories', 'dreams', 'places' then
      return true;

    when 'avatars' then
      return p_action = 'read' or v_record = v_uid;

    when 'letters' then
      return exists (
        select 1 from public.letters l
         where l.id = v_record
           and l.couple_id = v_couple_id
           and (l.author_id = v_uid
                or (p_action = 'read' and (l.recipient_id = v_uid or l.visibility = 'shared')))
      );

    when 'capsules' then
      if p_action = 'read' then
        return private.capsule_is_open(v_record);
      end if;
      -- Só quem criou coloca ou retira fotos, e só enquanto está selada.
      return exists (
        select 1 from public.time_capsules c
         where c.id = v_record
           and c.couple_id = v_couple_id
           and c.created_by = v_uid
           and c.opens_at > now()
      );

    else
      return false;
  end case;
end;
$$;

revoke all on function private.can_access_media(text, text) from public, anon;
grant execute on function private.can_access_media(text, text) to authenticated;

create policy "mundinho: ler" on storage.objects
  for select to authenticated
  using (bucket_id = 'mundinho' and private.can_access_media(name, 'read'));

create policy "mundinho: enviar" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'mundinho' and private.can_access_media(name, 'write'));

create policy "mundinho: apagar" on storage.objects
  for delete to authenticated
  using (bucket_id = 'mundinho' and private.can_access_media(name, 'write'));

-- Sem política de UPDATE: arquivos são imutáveis (cada envio usa um nome novo).
