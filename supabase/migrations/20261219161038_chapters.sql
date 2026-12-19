-- =============================================================================
-- Nosso Mundinho — Capítulos
-- Todas as tabelas de conteúdo, sempre vinculadas ao espaço do casal.
--
-- Integridade entre espaços: as referências entre tabelas usam chaves
-- compostas (id, couple_id), de modo que é impossível ligar um registro a
-- outro de um espaço diferente, mesmo por engano.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- places — Nosso mapa (vem antes de memories, que referencia um lugar)
-- -----------------------------------------------------------------------------
create table public.places (
  id           uuid primary key default gen_random_uuid(),
  couple_id    uuid not null default private.current_couple_id()
                 references public.couples (id) on delete cascade,
  created_by   uuid default auth.uid() references auth.users (id) on delete set null,
  name         text not null check (char_length(btrim(name)) between 1 and 120),
  address      text check (char_length(address) <= 300),
  latitude     numeric(9, 6) not null check (latitude between -90 and 90),
  longitude    numeric(9, 6) not null check (longitude between -180 and 180),
  category     text not null default 'other'
                 check (category in ('restaurant', 'travel', 'nature', 'culture', 'nightlife', 'home', 'other')),
  description  text check (char_length(description) <= 5000),
  photo_paths  text[] not null default '{}',
  status       text not null default 'wishlist' check (status in ('visited', 'wishlist')),
  is_favorite  boolean not null default false,
  visited_on   date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (id, couple_id)
);

create index places_couple_status_idx on public.places (couple_id, status);
create index places_created_by_idx on public.places (created_by);

-- -----------------------------------------------------------------------------
-- memories — Nossa história (cada memória é um capítulo)
-- -----------------------------------------------------------------------------
create table public.memories (
  id             uuid primary key default gen_random_uuid(),
  couple_id      uuid not null default private.current_couple_id()
                   references public.couples (id) on delete cascade,
  created_by     uuid default auth.uid() references auth.users (id) on delete set null,
  title          text not null check (char_length(btrim(title)) between 1 and 160),
  description    text check (char_length(description) <= 20000),
  memory_date    date not null,
  -- mês*100 + dia, para "Hoje no nosso passado"
  month_day      smallint generated always as
                   ((extract(month from memory_date) * 100 + extract(day from memory_date))::smallint) stored,
  category       text not null default 'other'
                   check (category in ('first_moments', 'dates', 'trips', 'celebrations',
                                       'funny', 'achievements', 'everyday', 'other')),
  location_name  text check (char_length(location_name) <= 200),
  place_id       uuid,
  is_favorite    boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (id, couple_id),
  foreign key (place_id, couple_id)
    references public.places (id, couple_id) on delete set null (place_id)
);

create index memories_couple_date_idx on public.memories (couple_id, memory_date desc);
create index memories_couple_month_day_idx on public.memories (couple_id, month_day);
create index memories_couple_favorite_idx on public.memories (couple_id) where is_favorite;
create index memories_place_idx on public.memories (place_id, couple_id);
create index memories_created_by_idx on public.memories (created_by);

-- -----------------------------------------------------------------------------
-- memory_media — fotografias e vídeos de uma memória
-- -----------------------------------------------------------------------------
create table public.memory_media (
  id            uuid primary key default gen_random_uuid(),
  couple_id     uuid not null default private.current_couple_id()
                  references public.couples (id) on delete cascade,
  memory_id     uuid not null,
  created_by    uuid default auth.uid() references auth.users (id) on delete set null,
  storage_path  text not null unique,
  media_type    text not null check (media_type in ('image', 'video')),
  mime_type     text not null check (char_length(mime_type) <= 100),
  size_bytes    bigint check (size_bytes >= 0),
  width         integer check (width > 0),
  height        integer check (height > 0),
  caption       text check (char_length(caption) <= 500),
  position      smallint not null default 0,
  created_at    timestamptz not null default now(),
  foreign key (memory_id, couple_id)
    references public.memories (id, couple_id) on delete cascade,
  -- O arquivo precisa morar na pasta do próprio espaço.
  check (storage_path like couple_id::text || '/memories/%')
);

create index memory_media_memory_idx on public.memory_media (memory_id, couple_id, position);
create index memory_media_couple_idx on public.memory_media (couple_id, created_at desc);
create index memory_media_created_by_idx on public.memory_media (created_by);

-- -----------------------------------------------------------------------------
-- dreams — Nossos sonhos
-- -----------------------------------------------------------------------------
create table public.dreams (
  id                 uuid primary key default gen_random_uuid(),
  couple_id          uuid not null default private.current_couple_id()
                       references public.couples (id) on delete cascade,
  created_by         uuid default auth.uid() references auth.users (id) on delete set null,
  title              text not null check (char_length(btrim(title)) between 1 and 160),
  description        text check (char_length(description) <= 5000),
  category           text not null default 'other'
                       check (category in ('travel', 'food', 'romance', 'adventure', 'fun', 'experiences', 'other')),
  image_path         text,
  priority           smallint check (priority between 1 and 3),
  estimated_cost     numeric(12, 2) check (estimated_cost >= 0),
  status             text not null default 'wish' check (status in ('wish', 'planning', 'done')),
  achieved_on        date,
  experience_report  text check (char_length(experience_report) <= 20000),
  memory_id          uuid,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  foreign key (memory_id, couple_id)
    references public.memories (id, couple_id) on delete set null (memory_id)
);

create index dreams_couple_status_idx on public.dreams (couple_id, status);
create index dreams_memory_idx on public.dreams (memory_id, couple_id);
create index dreams_created_by_idx on public.dreams (created_by);

-- -----------------------------------------------------------------------------
-- goals + goal_updates — Nossas conquistas
-- -----------------------------------------------------------------------------
create table public.goals (
  id            uuid primary key default gen_random_uuid(),
  couple_id     uuid not null default private.current_couple_id()
                  references public.couples (id) on delete cascade,
  created_by    uuid default auth.uid() references auth.users (id) on delete set null,
  name          text not null check (char_length(btrim(name)) between 1 and 160),
  description   text check (char_length(description) <= 5000),
  category      text not null default 'other'
                  check (category in ('financial', 'travel', 'relationship', 'personal', 'projects', 'other')),
  deadline      date,
  progress      smallint not null default 0 check (progress between 0 and 100),
  status        text not null default 'in_progress' check (status in ('in_progress', 'paused', 'completed')),
  completed_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (id, couple_id)
);

create index goals_couple_status_idx on public.goals (couple_id, status);
create index goals_created_by_idx on public.goals (created_by);

create table public.goal_updates (
  id          uuid primary key default gen_random_uuid(),
  couple_id   uuid not null default private.current_couple_id()
                references public.couples (id) on delete cascade,
  goal_id     uuid not null,
  author_id   uuid default auth.uid() references auth.users (id) on delete set null,
  progress    smallint not null check (progress between 0 and 100),
  note        text check (char_length(note) <= 2000),
  created_at  timestamptz not null default now(),
  foreign key (goal_id, couple_id)
    references public.goals (id, couple_id) on delete cascade
);

create index goal_updates_goal_idx on public.goal_updates (goal_id, couple_id, created_at desc);
create index goal_updates_author_idx on public.goal_updates (author_id);

-- Cada atualização registra o progresso e atualiza a meta (como o usuário,
-- portanto sujeito à RLS de goals).
create or replace function private.apply_goal_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.goals
     set progress     = new.progress,
         status       = case when new.progress = 100 then 'completed'
                             when status = 'completed' then 'in_progress'
                             else status end,
         completed_at = case when new.progress = 100 then coalesce(completed_at, now())
                             else null end
   where id = new.goal_id and couple_id = new.couple_id;
  return new;
end;
$$;

create trigger goal_updates_apply
  after insert on public.goal_updates
  for each row execute function private.apply_goal_update();

-- -----------------------------------------------------------------------------
-- letters — Nossas cartas
-- -----------------------------------------------------------------------------
create table public.letters (
  id            uuid primary key default gen_random_uuid(),
  couple_id     uuid not null default private.current_couple_id()
                  references public.couples (id) on delete cascade,
  author_id     uuid not null default auth.uid(),
  recipient_id  uuid not null,
  title         text not null check (char_length(btrim(title)) between 1 and 160),
  content       text not null check (char_length(content) between 1 and 50000),
  media_paths   text[] not null default '{}',
  visibility    text not null default 'private' check (visibility in ('private', 'shared')),
  letter_date   date not null default current_date,
  read_at       timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (author_id <> recipient_id),
  foreign key (couple_id, author_id)
    references public.couple_members (couple_id, user_id) on delete cascade,
  foreign key (couple_id, recipient_id)
    references public.couple_members (couple_id, user_id) on delete cascade
);

create index letters_couple_recipient_idx on public.letters (couple_id, recipient_id, created_at desc);
create index letters_couple_author_idx on public.letters (couple_id, author_id, created_at desc);

-- -----------------------------------------------------------------------------
-- time_capsules — Cápsulas do tempo
-- O conteúdo só é legível pela função open_time_capsule depois de opens_at.
-- As colunas de conteúdo não têm GRANT de leitura para authenticated.
-- -----------------------------------------------------------------------------
create table public.time_capsules (
  id                uuid primary key default gen_random_uuid(),
  couple_id         uuid not null default private.current_couple_id()
                      references public.couples (id) on delete cascade,
  created_by        uuid default auth.uid() references auth.users (id) on delete set null,
  title             text not null check (char_length(btrim(title)) between 1 and 160),
  content           text check (char_length(content) <= 50000),
  expectations      text check (char_length(expectations) <= 20000),
  personal_message  text check (char_length(personal_message) <= 20000),
  opens_at          timestamptz not null,
  opened_at         timestamptz,
  opened_by         uuid references auth.users (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (opens_at > created_at)
);

create index time_capsules_couple_opens_idx on public.time_capsules (couple_id, opens_at);
create index time_capsules_created_by_idx on public.time_capsules (created_by);
create index time_capsules_opened_by_idx on public.time_capsules (opened_by);

-- -----------------------------------------------------------------------------
-- special_dates — Nosso calendário
-- -----------------------------------------------------------------------------
create table public.special_dates (
  id                  uuid primary key default gen_random_uuid(),
  couple_id           uuid not null default private.current_couple_id()
                        references public.couples (id) on delete cascade,
  created_by          uuid default auth.uid() references auth.users (id) on delete set null,
  title               text not null check (char_length(btrim(title)) between 1 and 160),
  description         text check (char_length(description) <= 5000),
  event_date          date not null,
  end_date            date,
  category            text not null default 'event'
                        check (category in ('relationship_anniversary', 'birthday', 'trip',
                                            'celebration', 'event', 'important')),
  repeats_yearly      boolean not null default false,
  remind_days_before  smallint check (remind_days_before between 0 and 90),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  check (end_date is null or end_date >= event_date)
);

create index special_dates_couple_date_idx on public.special_dates (couple_id, event_date);
create index special_dates_created_by_idx on public.special_dates (created_by);

-- -----------------------------------------------------------------------------
-- date_ideas + date_history — Nossos encontros
-- -----------------------------------------------------------------------------
create table public.date_ideas (
  id           uuid primary key default gen_random_uuid(),
  couple_id    uuid not null default private.current_couple_id()
                 references public.couples (id) on delete cascade,
  created_by   uuid default auth.uid() references auth.users (id) on delete set null,
  title        text not null check (char_length(btrim(title)) between 1 and 160),
  description  text check (char_length(description) <= 2000),
  category     text not null
                 check (category in ('home', 'outdoor', 'romantic', 'budget', 'food',
                                     'adventure', 'movies_games', 'surprise')),
  budget       text not null default 'low' check (budget in ('free', 'low', 'medium', 'high')),
  setting      text not null default 'out' check (setting in ('home', 'outdoor', 'out')),
  duration     text not null default 'medium' check (duration in ('short', 'medium', 'long')),
  is_custom    boolean not null default true,
  is_archived  boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (id, couple_id)
);

create index date_ideas_couple_category_idx on public.date_ideas (couple_id, category) where not is_archived;
create index date_ideas_created_by_idx on public.date_ideas (created_by);

create table public.date_history (
  id            uuid primary key default gen_random_uuid(),
  couple_id     uuid not null default private.current_couple_id()
                  references public.couples (id) on delete cascade,
  created_by    uuid default auth.uid() references auth.users (id) on delete set null,
  date_idea_id  uuid,
  title         text not null check (char_length(btrim(title)) between 1 and 160),
  status        text not null default 'planned' check (status in ('planned', 'done', 'cancelled')),
  planned_for   date,
  done_on       date,
  notes         text check (char_length(notes) <= 5000),
  memory_id     uuid,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  foreign key (date_idea_id, couple_id)
    references public.date_ideas (id, couple_id) on delete set null (date_idea_id),
  foreign key (memory_id, couple_id)
    references public.memories (id, couple_id) on delete set null (memory_id)
);

create index date_history_couple_status_idx on public.date_history (couple_id, status, planned_for);
create index date_history_idea_idx on public.date_history (date_idea_id, couple_id);
create index date_history_memory_idx on public.date_history (memory_id, couple_id);
create index date_history_created_by_idx on public.date_history (created_by);

-- -----------------------------------------------------------------------------
-- couple_quotes — Uma frase para nós
-- -----------------------------------------------------------------------------
create table public.couple_quotes (
  id           uuid primary key default gen_random_uuid(),
  couple_id    uuid not null default private.current_couple_id()
                 references public.couples (id) on delete cascade,
  author_id    uuid default auth.uid() references auth.users (id) on delete set null,
  content      text not null check (char_length(btrim(content)) between 1 and 500),
  is_featured  boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index couple_quotes_couple_idx on public.couple_quotes (couple_id, created_at desc);
create index couple_quotes_author_idx on public.couple_quotes (author_id);
-- No máximo uma frase em destaque por espaço.
create unique index couple_quotes_one_featured_idx on public.couple_quotes (couple_id) where is_featured;

-- -----------------------------------------------------------------------------
-- updated_at
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array['places', 'memories', 'dreams', 'goals', 'letters', 'time_capsules',
                           'special_dates', 'date_ideas', 'date_history', 'couple_quotes']
  loop
    execute format(
      'create trigger %1$s_set_updated_at before update on public.%1$I
         for each row execute function private.set_updated_at()', t);
  end loop;
end;
$$;

-- -----------------------------------------------------------------------------
-- RLS e privilégios
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  -- Tabelas totalmente compartilhadas entre os dois membros.
  foreach t in array array['places', 'memories', 'memory_media', 'dreams', 'goals', 'goal_updates',
                           'special_dates', 'date_ideas', 'date_history', 'couple_quotes']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);

    execute format(
      'create policy "membros leem" on public.%I for select to authenticated
         using (couple_id = (select private.current_couple_id()))', t);
    execute format(
      'create policy "membros escrevem" on public.%I for insert to authenticated
         with check (couple_id = (select private.current_couple_id()))', t);
    execute format(
      'create policy "membros editam" on public.%I for update to authenticated
         using (couple_id = (select private.current_couple_id()))
         with check (couple_id = (select private.current_couple_id()))', t);
    execute format(
      'create policy "membros apagam" on public.%I for delete to authenticated
         using (couple_id = (select private.current_couple_id()))', t);
  end loop;
end;
$$;

-- Autoria não pode ser falsificada na criação.
create policy "autoria verdadeira" on public.memories as restrictive for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy "autoria verdadeira" on public.memory_media as restrictive for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy "autoria verdadeira" on public.goal_updates as restrictive for insert to authenticated
  with check (author_id = (select auth.uid()));
create policy "autoria verdadeira" on public.couple_quotes as restrictive for insert to authenticated
  with check (author_id = (select auth.uid()));

-- letters: privadas para o destinatário ou compartilhadas, conforme o autor.
alter table public.letters enable row level security;
revoke all on public.letters from anon, authenticated;
grant select, insert, delete on public.letters to authenticated;
grant update (title, content, media_paths, visibility, letter_date, recipient_id) on public.letters to authenticated;

create policy "autor, destinatário ou carta compartilhada" on public.letters
  for select to authenticated
  using (
    couple_id = (select private.current_couple_id())
    and (
      author_id = (select auth.uid())
      or recipient_id = (select auth.uid())
      or visibility = 'shared'
    )
  );

create policy "escrever como si mesmo" on public.letters
  for insert to authenticated
  with check (
    couple_id = (select private.current_couple_id())
    and author_id = (select auth.uid())
  );

create policy "só o autor edita" on public.letters
  for update to authenticated
  using (couple_id = (select private.current_couple_id()) and author_id = (select auth.uid()))
  with check (couple_id = (select private.current_couple_id()) and author_id = (select auth.uid()));

create policy "só o autor apaga" on public.letters
  for delete to authenticated
  using (couple_id = (select private.current_couple_id()) and author_id = (select auth.uid()));

-- O destinatário marca como lida (única alteração permitida a ele).
create or replace function public.mark_letter_read(p_letter_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_read_at timestamptz;
begin
  update public.letters
     set read_at = coalesce(read_at, now())
   where id = p_letter_id
     and recipient_id = (select auth.uid())
     and couple_id = private.current_couple_id()
  returning read_at into v_read_at;

  if v_read_at is null then
    raise exception 'Carta não encontrada.' using errcode = 'P0002';
  end if;
  return v_read_at;
end;
$$;

revoke all on function public.mark_letter_read(uuid) from public, anon;
grant execute on function public.mark_letter_read(uuid) to authenticated;

-- time_capsules: leitura apenas dos metadados; conteúdo selado no servidor.
alter table public.time_capsules enable row level security;
revoke all on public.time_capsules from anon, authenticated;
grant select (id, couple_id, created_by, title, opens_at, opened_at, opened_by, created_at, updated_at)
  on public.time_capsules to authenticated;
grant insert (title, content, expectations, personal_message, opens_at)
  on public.time_capsules to authenticated;
grant delete on public.time_capsules to authenticated;

create policy "membros veem as cápsulas (só metadados)" on public.time_capsules
  for select to authenticated
  using (couple_id = (select private.current_couple_id()));

create policy "membros selam cápsulas" on public.time_capsules
  for insert to authenticated
  with check (
    couple_id = (select private.current_couple_id())
    and created_by = (select auth.uid())
    and opens_at > now()
  );

create policy "quem selou pode desfazer antes da abertura" on public.time_capsules
  for delete to authenticated
  using (
    couple_id = (select private.current_couple_id())
    and created_by = (select auth.uid())
    and opened_at is null
  );

create or replace function private.capsule_is_open(p_capsule_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.time_capsules c
     where c.id = p_capsule_id
       and c.couple_id = private.current_couple_id()
       and c.opens_at <= now()
  );
$$;

revoke all on function private.capsule_is_open(uuid) from public, anon;
grant execute on function private.capsule_is_open(uuid) to authenticated;

-- Abre (e lê) uma cápsula. Recusa antes de opens_at — validação no servidor.
create or replace function public.open_time_capsule(p_capsule_id uuid)
returns table (
  id uuid,
  title text,
  content text,
  expectations text,
  personal_message text,
  opens_at timestamptz,
  opened_at timestamptz,
  opened_by uuid,
  created_by uuid,
  created_at timestamptz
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
           c.opens_at, c.opened_at, c.opened_by, c.created_by, c.created_at
      from public.time_capsules c
     where c.id = p_capsule_id;
end;
$$;

revoke all on function public.open_time_capsule(uuid) from public, anon;
grant execute on function public.open_time_capsule(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- Ideias de encontro iniciais (genéricas, editáveis e arquiváveis).
-- Não contêm nenhuma informação pessoal do casal.
-- -----------------------------------------------------------------------------
create or replace function private.seed_date_ideas()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  insert into public.date_ideas (couple_id, created_by, title, description, category, budget, setting, duration, is_custom)
  values
    (new.id, new.created_by, 'Noite de massa caseira', 'Cozinhar uma receita do zero, com música e vinho.', 'home', 'low', 'home', 'medium', false),
    (new.id, new.created_by, 'Cabana de cobertores', 'Montar uma cabana na sala e assistir a um filme lá dentro.', 'home', 'free', 'home', 'medium', false),
    (new.id, new.created_by, 'Piquenique no parque', 'Cesta, toalha xadrez e uma tarde sem pressa.', 'outdoor', 'low', 'outdoor', 'medium', false),
    (new.id, new.created_by, 'Caçar o pôr do sol', 'Escolher um mirante e chegar meia hora antes.', 'outdoor', 'free', 'outdoor', 'short', false),
    (new.id, new.created_by, 'Jantar à luz de velas', 'Mesa posta, roupa especial e celular longe.', 'romantic', 'medium', 'home', 'medium', false),
    (new.id, new.created_by, 'Cartas para daqui a um ano', 'Cada um escreve uma carta e guarda numa cápsula do tempo.', 'romantic', 'free', 'home', 'short', false),
    (new.id, new.created_by, 'Feira de rua', 'Provar alguma coisa nova em cada barraca.', 'budget', 'low', 'outdoor', 'medium', false),
    (new.id, new.created_by, 'Tour de cafeterias', 'Visitar três cafés novos e eleger o favorito.', 'food', 'medium', 'out', 'medium', false),
    (new.id, new.created_by, 'Restaurante de uma cozinha desconhecida', 'Escolher um país cuja comida nenhum dos dois provou.', 'food', 'medium', 'out', 'medium', false),
    (new.id, new.created_by, 'Trilha com cachoeira', 'Uma trilha leve, lanche na mochila e banho de rio.', 'adventure', 'low', 'outdoor', 'long', false),
    (new.id, new.created_by, 'Viagem-surpresa de um dia', 'Um escolhe o destino, o outro só descobre na estrada.', 'adventure', 'high', 'out', 'long', false),
    (new.id, new.created_by, 'Maratona de trilogia', 'Pipoca, três filmes seguidos e votação do melhor.', 'movies_games', 'free', 'home', 'long', false),
    (new.id, new.created_by, 'Torneio de jogos de tabuleiro', 'Melhor de cinco; quem perder prepara o café da manhã.', 'movies_games', 'free', 'home', 'medium', false),
    (new.id, new.created_by, 'Encontro às cegas planejado', 'Um planeja tudo em segredo; o outro só sabe o horário.', 'surprise', 'medium', 'out', 'medium', false),
    (new.id, new.created_by, 'Caça ao tesouro em casa', 'Pistas espalhadas pela casa levando a um presente.', 'surprise', 'low', 'home', 'short', false),
    (new.id, new.created_by, 'Observar estrelas', 'Longe das luzes da cidade, com uma manta e um app de constelações.', 'romantic', 'free', 'outdoor', 'medium', false);
  return new;
end;
$$;

create trigger couples_seed_date_ideas
  after insert on public.couples
  for each row execute function private.seed_date_ideas();
