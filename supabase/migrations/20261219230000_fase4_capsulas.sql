-- =============================================================================
-- Fase 4 — cápsulas do tempo com fotos
--
-- O conteúdo e a lista de fotos de uma cápsula só saem do banco por
-- open_time_capsule, e só depois de opens_at. Quem criou não lê antes.
-- =============================================================================

alter table public.time_capsules
  add column media_paths text[] not null default '{}'
    check (cardinality(media_paths) <= 12);
-- Sem GRANT de leitura, inserção ou edição nesta coluna: só as funções abaixo mexem.

-- Cria a cápsula. A data de abertura é um dia, que começa à meia-noite no fuso do casal.
create or replace function public.create_time_capsule(
  p_title text, p_content text, p_expectations text, p_personal_message text, p_open_on date)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_timezone text;
  v_opens_at timestamptz;
  v_id uuid;
begin
  select c.timezone into v_timezone from public.couples c where c.id = private.current_couple_id();
  if v_timezone is null then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;
  if p_open_on is null or p_open_on > (now() at time zone v_timezone)::date + 36500 then
    raise exception 'Escolha uma data de abertura válida.' using errcode = 'P0001';
  end if;
  v_opens_at := p_open_on::timestamp at time zone v_timezone;
  if v_opens_at <= now() then
    raise exception 'A cápsula só pode abrir a partir de amanhã.' using errcode = 'P0001';
  end if;

  insert into public.time_capsules (title, content, expectations, personal_message, opens_at)
  values (p_title, nullif(p_content, ''), nullif(p_expectations, ''), nullif(p_personal_message, ''), v_opens_at)
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.create_time_capsule(text, text, text, text, date) from public, anon;
grant execute on function public.create_time_capsule(text, text, text, text, date) to authenticated;

-- Liga fotos já enviadas à cápsula. Só quem a criou, e só enquanto selada.
create or replace function public.attach_capsule_media(p_capsule_id uuid, p_paths text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_couple_id uuid := private.current_couple_id();
  v_prefix text;
  v_current text[];
begin
  select c.media_paths into v_current
    from public.time_capsules c
   where c.id = p_capsule_id and c.couple_id = v_couple_id
     and c.created_by = (select auth.uid()) and c.opens_at > now();
  if not found then
    raise exception 'Cápsula não encontrada.' using errcode = 'P0002';
  end if;

  v_prefix := v_couple_id::text || '/capsules/' || p_capsule_id::text || '/';
  if p_paths is null or cardinality(p_paths) not between 1 and 12
     or cardinality(v_current) + cardinality(p_paths) > 12 then
    raise exception 'Cada cápsula guarda até 12 fotos.' using errcode = 'P0001';
  end if;
  if exists (
    select 1 from unnest(p_paths) as p
     where left(p, length(v_prefix)) <> v_prefix
        or substr(p, length(v_prefix) + 1) !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg|gif)$'
  ) then
    raise exception 'Arquivo inválido.' using errcode = 'P0001';
  end if;

  update public.time_capsules set media_paths = v_current || p_paths where id = p_capsule_id;
end;
$$;

revoke all on function public.attach_capsule_media(uuid, text[]) from public, anon;
grant execute on function public.attach_capsule_media(uuid, text[]) to authenticated;

-- Desfaz uma cápsula ainda selada e devolve as fotos, para o servidor apagá-las.
create or replace function public.delete_time_capsule(p_capsule_id uuid)
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_paths text[];
begin
  delete from public.time_capsules c
   where c.id = p_capsule_id and c.couple_id = private.current_couple_id()
     and c.created_by = (select auth.uid()) and c.opens_at > now()
  returning c.media_paths into v_paths;
  if not found then
    raise exception 'Cápsula não encontrada ou já pode ser aberta.' using errcode = 'P0002';
  end if;
  return v_paths;
end;
$$;

revoke all on function public.delete_time_capsule(uuid) from public, anon;
grant execute on function public.delete_time_capsule(uuid) to authenticated;
-- Apagar só por delete_time_capsule: apagar direto deixaria as fotos órfãs.
revoke delete on public.time_capsules from authenticated;

-- open_time_capsule passa a devolver também as fotos.
drop function public.open_time_capsule(uuid);
create function public.open_time_capsule(p_capsule_id uuid)
returns table (
  id uuid, title text, content text, expectations text, personal_message text,
  opens_at timestamptz, opened_at timestamptz, opened_by uuid, created_by uuid, created_at timestamptz,
  media_paths text[]
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_couple_id uuid := private.current_couple_id();
  v_opens_at timestamptz;
begin
  if v_couple_id is null then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;

  select c.opens_at into v_opens_at
    from public.time_capsules c
   where c.id = p_capsule_id and c.couple_id = v_couple_id;

  if v_opens_at is null then
    raise exception 'Cápsula não encontrada.' using errcode = 'P0002';
  end if;

  if v_opens_at > now() then
    raise exception 'Esta cápsula ainda está selada.' using errcode = 'P0001';
  end if;

  update public.time_capsules c
     set opened_at = now(), opened_by = (select auth.uid())
   where c.id = p_capsule_id and c.opened_at is null;

  return query
    select c.id, c.title, c.content, c.expectations, c.personal_message,
           c.opens_at, c.opened_at, c.opened_by, c.created_by, c.created_at, c.media_paths
      from public.time_capsules c
     where c.id = p_capsule_id;
end;
$$;

revoke all on function public.open_time_capsule(uuid) from public, anon;
grant execute on function public.open_time_capsule(uuid) to authenticated;
