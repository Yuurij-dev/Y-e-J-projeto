-- Arquivos de carta lida também ficam imutáveis: o autor não envia nem troca fotos
-- depois da leitura. Apagar continua permitido, pois apagar a carta inteira remove os arquivos.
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
           and ((l.author_id = v_uid and (p_action in ('read', 'delete') or l.read_at is null))
                or (p_action = 'read' and (l.recipient_id = v_uid or l.visibility = 'shared')))
      );

    when 'capsules' then
      if p_action = 'read' then
        return private.capsule_is_open(v_record);
      end if;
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

drop policy "mundinho: apagar" on storage.objects;
create policy "mundinho: apagar" on storage.objects
  for delete to authenticated
  using (bucket_id = 'mundinho' and private.can_access_media(name, 'delete'));
