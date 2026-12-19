-- =============================================================================
-- Nosso Mundinho — Fundação
-- Espaço do casal, membros, convites e funções auxiliares de segurança.
--
-- Modelo de acesso:
--   * Esta instalação hospeda UM único casal (create_couple recusa um segundo).
--   * Cada usuário pertence a no máximo um espaço (couple_members.user_id unique).
--   * Cada espaço tem no máximo dois membros.
--   * O segundo membro só entra com um convite de uso único (token com hash).
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- Schema privado: não é exposto pela Data API. Guarda as funções usadas pelas
-- políticas de RLS.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- -----------------------------------------------------------------------------
-- Utilitários
-- -----------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- couples
-- -----------------------------------------------------------------------------
create table public.couples (
  id                       uuid primary key default gen_random_uuid(),
  name                     text not null default 'Nosso Mundinho'
                             check (char_length(name) between 1 and 80),
  relationship_started_on  date,
  featured_photo_path      text,
  timezone                 text not null default 'America/Sao_Paulo'
                             check (char_length(timezone) between 1 and 64),
  created_by               uuid references auth.users (id) on delete set null,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

comment on table public.couples is 'O espaço compartilhado do casal: o livro.';

create trigger couples_set_updated_at
  before update on public.couples
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- couple_members (também é o perfil individual de cada um)
-- -----------------------------------------------------------------------------
create table public.couple_members (
  couple_id     uuid not null references public.couples (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  role          text not null default 'partner' check (role in ('owner', 'partner')),
  display_name  text not null check (char_length(btrim(display_name)) between 1 and 60),
  avatar_path   text,
  birthday      date,
  joined_at     timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  primary key (couple_id, user_id),
  constraint couple_members_one_space_per_user unique (user_id)
);

comment on table public.couple_members is 'Yuri e Júlia: membros do espaço e seus perfis.';

create trigger couple_members_set_updated_at
  before update on public.couple_members
  for each row execute function private.set_updated_at();

-- Nunca mais de dois membros por espaço (protege também contra corridas: a
-- função trava a linha do casal antes de contar).
create or replace function private.enforce_two_members()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from public.couples where id = new.couple_id for update;
  if (select count(*) from public.couple_members where couple_id = new.couple_id) >= 2 then
    raise exception 'Este espaço já tem dois membros.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger couple_members_max_two
  before insert on public.couple_members
  for each row execute function private.enforce_two_members();

-- -----------------------------------------------------------------------------
-- couple_invites — convite de uso único para o segundo membro.
-- Só o hash SHA-256 do token é guardado; o token aparece uma única vez.
-- -----------------------------------------------------------------------------
create table public.couple_invites (
  id           uuid primary key default gen_random_uuid(),
  couple_id    uuid not null references public.couples (id) on delete cascade,
  token_hash   text not null unique,
  created_by   uuid not null references auth.users (id) on delete cascade,
  expires_at   timestamptz not null default now() + interval '7 days',
  accepted_by  uuid references auth.users (id) on delete set null,
  accepted_at  timestamptz,
  revoked_at   timestamptz,
  created_at   timestamptz not null default now()
);

create index couple_invites_couple_id_idx on public.couple_invites (couple_id);
create index couple_invites_created_by_idx on public.couple_invites (created_by);
create index couple_invites_accepted_by_idx on public.couple_invites (accepted_by);

-- -----------------------------------------------------------------------------
-- Funções auxiliares das políticas (SECURITY DEFINER no schema privado para
-- evitar recursão de RLS em couple_members). Sempre escopadas a auth.uid().
-- -----------------------------------------------------------------------------
create or replace function private.current_couple_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.couple_id
  from public.couple_members m
  where m.user_id = (select auth.uid());
$$;

revoke all on function private.current_couple_id() from public, anon;
grant execute on function private.current_couple_id() to authenticated;

-- -----------------------------------------------------------------------------
-- RLS
-- -----------------------------------------------------------------------------
alter table public.couples        enable row level security;
alter table public.couple_members enable row level security;
alter table public.couple_invites enable row level security;

-- Privilégios explícitos: anon não acessa nada; authenticated só o necessário.
revoke all on public.couples, public.couple_members, public.couple_invites from anon, authenticated;

grant select on public.couples to authenticated;
grant update (name, relationship_started_on, featured_photo_path, timezone)
  on public.couples to authenticated;

grant select on public.couple_members to authenticated;
grant update (display_name, avatar_path, birthday)
  on public.couple_members to authenticated;

grant select (id, couple_id, created_by, expires_at, accepted_by, accepted_at, revoked_at, created_at)
  on public.couple_invites to authenticated;

create policy "membros veem o próprio espaço"
  on public.couples for select to authenticated
  using (id = (select private.current_couple_id()));

create policy "membros editam o próprio espaço"
  on public.couples for update to authenticated
  using (id = (select private.current_couple_id()))
  with check (id = (select private.current_couple_id()));

create policy "membros veem os membros do próprio espaço"
  on public.couple_members for select to authenticated
  using (couple_id = (select private.current_couple_id()));

create policy "cada um edita o próprio perfil"
  on public.couple_members for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "membros veem os convites do próprio espaço"
  on public.couple_invites for select to authenticated
  using (couple_id = (select private.current_couple_id()));

-- -----------------------------------------------------------------------------
-- RPCs (públicas, mas só para authenticated, e cada uma valida auth.uid()).
-- -----------------------------------------------------------------------------

-- Cria o espaço do casal e torna quem chamou o primeiro membro.
create or replace function public.create_couple(p_display_name text, p_couple_name text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_couple_id uuid;
begin
  if v_uid is null then
    raise exception 'Autenticação necessária.' using errcode = '42501';
  end if;

  if exists (select 1 from public.couple_members where user_id = v_uid) then
    raise exception 'Você já faz parte de um espaço.' using errcode = 'P0001';
  end if;

  -- Instalação exclusiva: só pode existir um livro.
  perform pg_advisory_xact_lock(hashtext('nosso_mundinho.create_couple'));
  if exists (select 1 from public.couples) then
    raise exception 'Este livro já tem dono. Peça um convite.' using errcode = 'P0001';
  end if;

  if p_display_name is null or char_length(btrim(p_display_name)) not between 1 and 60 then
    raise exception 'Informe seu nome (até 60 caracteres).' using errcode = '22023';
  end if;

  insert into public.couples (name, created_by)
  values (coalesce(nullif(btrim(p_couple_name), ''), 'Nosso Mundinho'), v_uid)
  returning id into v_couple_id;

  insert into public.couple_members (couple_id, user_id, role, display_name)
  values (v_couple_id, v_uid, 'owner', btrim(p_display_name));

  return v_couple_id;
end;
$$;

-- Gera um convite e devolve o token em texto puro (uma única vez).
create or replace function public.create_couple_invite()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_couple_id uuid;
  v_token text;
begin
  select couple_id into v_couple_id from public.couple_members where user_id = v_uid;
  if v_couple_id is null then
    raise exception 'Você não faz parte de um espaço.' using errcode = '42501';
  end if;

  if (select count(*) from public.couple_members where couple_id = v_couple_id) >= 2 then
    raise exception 'O espaço já está completo.' using errcode = 'P0001';
  end if;

  -- Só um convite ativo por vez.
  update public.couple_invites
     set revoked_at = now()
   where couple_id = v_couple_id
     and accepted_at is null
     and revoked_at is null;

  v_token := encode(extensions.gen_random_bytes(32), 'hex');

  insert into public.couple_invites (couple_id, token_hash, created_by)
  values (v_couple_id, encode(extensions.digest(v_token, 'sha256'), 'hex'), v_uid);

  return v_token;
end;
$$;

-- Aceita um convite e entra no espaço.
create or replace function public.accept_couple_invite(p_token text, p_display_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_invite public.couple_invites;
begin
  if v_uid is null then
    raise exception 'Autenticação necessária.' using errcode = '42501';
  end if;

  if exists (select 1 from public.couple_members where user_id = v_uid) then
    raise exception 'Você já faz parte de um espaço.' using errcode = 'P0001';
  end if;

  if p_display_name is null or char_length(btrim(p_display_name)) not between 1 and 60 then
    raise exception 'Informe seu nome (até 60 caracteres).' using errcode = '22023';
  end if;

  select * into v_invite
    from public.couple_invites
   where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')
   for update;

  if v_invite.id is null
     or v_invite.accepted_at is not null
     or v_invite.revoked_at is not null
     or v_invite.expires_at < now() then
    raise exception 'Convite inválido ou expirado.' using errcode = 'P0001';
  end if;

  insert into public.couple_members (couple_id, user_id, role, display_name)
  values (v_invite.couple_id, v_uid, 'partner', btrim(p_display_name));

  update public.couple_invites
     set accepted_by = v_uid, accepted_at = now()
   where id = v_invite.id;

  return v_invite.couple_id;
end;
$$;

-- Cancela o convite ativo.
create or replace function public.revoke_couple_invites()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_couple_id uuid := private.current_couple_id();
begin
  if v_couple_id is null then
    raise exception 'Você não faz parte de um espaço.' using errcode = '42501';
  end if;

  update public.couple_invites
     set revoked_at = now()
   where couple_id = v_couple_id
     and accepted_at is null
     and revoked_at is null;
end;
$$;

revoke all on function public.create_couple(text, text) from public, anon;
revoke all on function public.create_couple_invite() from public, anon;
revoke all on function public.accept_couple_invite(text, text) from public, anon;
revoke all on function public.revoke_couple_invites() from public, anon;
grant execute on function public.create_couple(text, text) to authenticated;
grant execute on function public.create_couple_invite() to authenticated;
grant execute on function public.accept_couple_invite(text, text) to authenticated;
grant execute on function public.revoke_couple_invites() to authenticated;
