-- Testes de segurança (pgTAP). Rodar com: pnpm test:db
-- A = primeira pessoa, B = segunda pessoa, C = estranho com conta.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select no_plan();

-- O teste precisa de um banco sem casal; tudo é desfeito no rollback.
delete from public.couples;

insert into auth.users (id, email, aud, role) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'a@teste.local', 'authenticated', 'authenticated'),
  ('bbbbbbbb-0000-4000-8000-000000000002', 'b@teste.local', 'authenticated', 'authenticated'),
  ('cccccccc-0000-4000-8000-000000000003', 'c@teste.local', 'authenticated', 'authenticated');

create function pg_temp.sou(p_letra text) returns void language plpgsql as $$
declare v_id text := case p_letra
  when 'a' then 'aaaaaaaa-0000-4000-8000-000000000001'
  when 'b' then 'bbbbbbbb-0000-4000-8000-000000000002'
  when 'c' then 'cccccccc-0000-4000-8000-000000000003' end;
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', v_id, 'role', 'authenticated')::text, true);
end $$;

create temp table ctx (k text primary key, v text);
grant all on ctx to authenticated, anon;

-- Toda tabela pública tem RLS, e anon não tem privilégio em nenhuma ------------
select is_empty(
  $$ select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r','p') and not c.relrowsecurity $$,
  'todas as tabelas públicas têm RLS');
select is_empty(
  $$ select table_name, privilege_type from information_schema.role_table_grants
      where table_schema = 'public' and grantee in ('anon','PUBLIC') $$,
  'anon não tem privilégio em nenhuma tabela');
select is_empty(
  $$ select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')
        and p.prosecdef $$,
  'anon não executa funções privilegiadas');

-- Criação do espaço e convite ---------------------------------------------------
select pg_temp.sou('a');
insert into ctx select 'couple', public.create_couple('Pessoa A');
select throws_ok($$ select public.create_couple('De novo') $$, 'P0001', null, 'A não cria dois espaços');
select is((select count(*)::int from date_ideas), 16, 'ideias iniciais foram semeadas');
insert into ctx select 'token_velho', public.create_couple_invite();
insert into ctx select 'token', public.create_couple_invite();
select throws_ok($$ select token_hash from couple_invites $$, '42501', null, 'o hash do convite não é legível');
select throws_ok($$ insert into couple_members (couple_id, user_id, display_name)
  select v::uuid, 'cccccccc-0000-4000-8000-000000000003', 'C' from ctx where k = 'couple' $$,
  '42501', null, 'ninguém entra sem passar pelo convite');

select pg_temp.sou('c');
select throws_ok($$ select public.create_couple('C') $$, 'P0001', null, 'estranho não cria outro livro');
select throws_ok($$ select public.create_couple_invite() $$, '42501', null, 'estranho não gera convite');
select throws_ok($$ select public.accept_couple_invite('errado', 'C') $$, 'P0001', null, 'token errado é recusado');

select pg_temp.sou('b');
select throws_ok($$ select public.accept_couple_invite((select v from ctx where k='token_velho'), 'B') $$,
  'P0001', null, 'convite substituído não vale');
select lives_ok($$ select public.accept_couple_invite((select v from ctx where k='token'), 'Pessoa B') $$, 'B aceita o convite');
select is((select count(*)::int from couple_members), 2, 'B vê os dois membros');

select pg_temp.sou('c');
select throws_ok($$ select public.accept_couple_invite((select v from ctx where k='token'), 'C') $$,
  'P0001', null, 'convite é de uso único');

select pg_temp.sou('a');
select throws_ok($$ select public.create_couple_invite() $$, 'P0001', null, 'espaço completo não gera convite');

-- Conteúdo compartilhado ----------------------------------------------------------
insert into memories (id, title, memory_date) values
  ('11111111-0000-4000-8000-000000000001', 'Capítulo', '2024-02-29');
select is((select month_day::int from memories), 229, 'month_day é calculado');
insert into goals (id, name) values ('22222222-0000-4000-8000-000000000001', 'Meta');

select pg_temp.sou('b');
select is((select count(*)::int from memories), 1, 'B lê a memória de A');
update memories set title = 'Editado por B';
select is((select title from memories), 'Editado por B', 'B edita a memória de A');
insert into goal_updates (goal_id, progress) values ('22222222-0000-4000-8000-000000000001', 100);
select is((select status from goals), 'completed', 'progresso 100 conclui a meta');
select throws_ok($$ insert into memories (title, memory_date, created_by)
  values ('x', '2024-01-01', 'aaaaaaaa-0000-4000-8000-000000000001') $$, '42501', null, 'autoria não é falsificável');
update couple_members set display_name = 'Invadido' where user_id = 'aaaaaaaa-0000-4000-8000-000000000001';
select is((select display_name from couple_members where user_id = 'aaaaaaaa-0000-4000-8000-000000000001'),
  'Pessoa A', 'B não edita o perfil de A');
select throws_ok($$ update couple_members set role = 'owner' $$, '42501', null, 'papel não é editável');

-- Cartas ----------------------------------------------------------------------------
select pg_temp.sou('a');
insert into letters (id, recipient_id, title, content) values
  ('33333333-0000-4000-8000-000000000001', 'bbbbbbbb-0000-4000-8000-000000000002', 'Carta', 'Texto');
select throws_ok($$ update letters set read_at = now() $$, '42501', null, 'autor não marca como lida');
select throws_ok($$ select public.mark_letter_read('33333333-0000-4000-8000-000000000001') $$,
  'P0002', null, 'só o destinatário marca como lida');
select throws_ok($$ insert into letters (author_id, recipient_id, title, content) values
  ('bbbbbbbb-0000-4000-8000-000000000002','aaaaaaaa-0000-4000-8000-000000000001','x','y') $$,
  '42501', null, 'ninguém escreve em nome do outro');
select pg_temp.sou('b');
select is((select count(*)::int from letters), 1, 'destinatário lê a carta');
update letters set content = 'adulterada';
select is((select content from letters), 'Texto', 'destinatário não altera a carta');
select lives_ok($$ select public.mark_letter_read('33333333-0000-4000-8000-000000000001') $$, 'destinatário marca como lida');

-- Cápsulas ----------------------------------------------------------------------------
select pg_temp.sou('a');
insert into time_capsules (title, content, opens_at) values ('Futuro', 'segredo', now() + interval '1 day');
insert into ctx select 'capsula', id from time_capsules;
select throws_ok($$ select content from time_capsules $$, '42501', null, 'conteúdo da cápsula não é legível direto');
select throws_ok($$ select * from public.open_time_capsule((select v::uuid from ctx where k='capsula')) $$,
  'P0001', null, 'cápsula não abre antes da data');
select throws_ok($$ update time_capsules set opens_at = now() $$, '42501', null, 'data de abertura não é adiantável');
select throws_ok($$ insert into time_capsules (title, opens_at) values ('x', now() - interval '1 day') $$,
  null, null, 'cápsula não nasce aberta');

-- Arquivos ------------------------------------------------------------------------------
create function pg_temp.caminho(p_resto text) returns text language sql as
  $$ select (select v from ctx where k = 'couple') || '/' || p_resto $$;
select ok(private.can_access_media(pg_temp.caminho('memories/11111111-0000-4000-8000-000000000001/a.jpg'), 'write'), 'membro envia foto');
select ok(private.can_access_media(pg_temp.caminho('capsules/' || (select v from ctx where k='capsula') || '/a.jpg'), 'write'), 'criador sela foto na cápsula');
select ok(not private.can_access_media(pg_temp.caminho('capsules/' || (select v from ctx where k='capsula') || '/a.jpg'), 'read'), 'foto da cápsula fica selada');
select ok(not private.can_access_media(pg_temp.caminho('avatars/bbbbbbbb-0000-4000-8000-000000000002/a.jpg'), 'write'), 'A não troca a foto de B');
select ok(not private.can_access_media(pg_temp.caminho('outra/11111111-0000-4000-8000-000000000001/a.jpg'), 'write'), 'área desconhecida é recusada');
select ok(not private.can_access_media(pg_temp.caminho('memories/nao-uuid/a.jpg'), 'write'), 'caminho malformado é recusado');
select pg_temp.sou('b');
select ok(private.can_access_media(pg_temp.caminho('letters/33333333-0000-4000-8000-000000000001/a.jpg'), 'read'), 'destinatário vê foto da carta');
select ok(not private.can_access_media(pg_temp.caminho('letters/33333333-0000-4000-8000-000000000001/a.jpg'), 'write'), 'destinatário não altera foto da carta');
select ok(not private.can_access_media(pg_temp.caminho('capsules/' || (select v from ctx where k='capsula') || '/a.jpg'), 'write'), 'B não mexe na cápsula de A');
select pg_temp.sou('a');
select ok(not private.can_access_media(pg_temp.caminho('letters/33333333-0000-4000-8000-000000000001/a.jpg'), 'write'), 'autor não envia foto em carta já lida');
select ok(private.can_access_media(pg_temp.caminho('letters/33333333-0000-4000-8000-000000000001/a.jpg'), 'delete'), 'autor ainda apaga os arquivos da carta lida');
select pg_temp.sou('b');

-- Passada a data, abre.
reset role;
alter table public.time_capsules disable trigger user;
update public.time_capsules set created_at = now() - interval '2 days', opens_at = now() - interval '1 day';
alter table public.time_capsules enable trigger user;
select pg_temp.sou('b');
select is((select content from public.open_time_capsule((select v::uuid from ctx where k='capsula'))), 'segredo', 'cápsula abre na data');
select ok(private.can_access_media(pg_temp.caminho('capsules/' || (select v from ctx where k='capsula') || '/a.jpg'), 'read'), 'fotos são liberadas com a cápsula');

-- Funções da fase 4: cápsulas -----------------------------------------------------------
select is((select cardinality(media_paths) from public.open_time_capsule((select v::uuid from ctx where k='capsula'))), 0, 'cápsula aberta devolve a lista de fotos');
select pg_temp.sou('a');
select throws_ok($$ select public.create_time_capsule('x', 'y', null, null, current_date - 1) $$, 'P0001', null, 'função não cria cápsula no passado');
select throws_ok($$ select public.create_time_capsule('x', 'y', null, null, current_date) $$, 'P0001', null, 'cápsula não abre no próprio dia da criação');
select lives_ok($$ insert into ctx select 'c2', public.create_time_capsule('Futuro 2', 'conteúdo', null, null, current_date + 30)::text $$, 'função cria cápsula futura');
select throws_ok($$ select media_paths from time_capsules $$, '42501', null, 'lista de fotos não é legível direto');
select lives_ok($$ select public.attach_capsule_media((select v::uuid from ctx where k='c2'),
  array[pg_temp.caminho('capsules/' || (select v from ctx where k='c2') || '/a1b2c3d4-0000-4000-8000-000000000001.webp')]) $$, 'criador liga foto à cápsula selada');
select throws_ok($$ select public.attach_capsule_media((select v::uuid from ctx where k='c2'),
  array[pg_temp.caminho('capsules/' || (select v from ctx where k='capsula') || '/a1b2c3d4-0000-4000-8000-000000000002.webp')]) $$, 'P0001', null, 'foto de outra cápsula é recusada');
select throws_ok($$ select public.attach_capsule_media((select v::uuid from ctx where k='c2'),
  array[pg_temp.caminho('capsules/' || (select v from ctx where k='c2') || '/../x.webp')]) $$, 'P0001', null, 'caminho com .. é recusado');
select throws_ok($$ delete from time_capsules $$, '42501', null, 'apagar direto não é permitido');
select pg_temp.sou('b');
select throws_ok($$ select public.attach_capsule_media((select v::uuid from ctx where k='c2'),
  array[pg_temp.caminho('capsules/' || (select v from ctx where k='c2') || '/a1b2c3d4-0000-4000-8000-000000000003.webp')]) $$, 'P0002', null, 'B não liga foto à cápsula de A');
select throws_ok($$ select public.delete_time_capsule((select v::uuid from ctx where k='c2')) $$, 'P0002', null, 'B não desfaz a cápsula de A');
select pg_temp.sou('a');
select is((select cardinality(public.delete_time_capsule((select v::uuid from ctx where k='c2')))), 1, 'criador desfaz a cápsula selada e recebe as fotos');
select throws_ok($$ select public.delete_time_capsule((select v::uuid from ctx where k='capsula')) $$, 'P0002', null, 'cápsula já aberta não é desfeita');

-- Estranho com conta não vê nada -----------------------------------------------------------
select pg_temp.sou('c');
select is((select count(*)::int from couples), 0, 'C não vê o espaço');
select is((select count(*)::int from couple_members), 0, 'C não vê os membros');
select is((select count(*)::int from couple_invites), 0, 'C não vê convites');
select is((select count(*)::int from memories), 0, 'C não vê memórias');
select is((select count(*)::int from letters), 0, 'C não vê cartas');
select is((select count(*)::int from time_capsules), 0, 'C não vê cápsulas');
select is((select count(*)::int from date_ideas), 0, 'C não vê ideias');
select throws_ok($$ insert into memories (couple_id, title, memory_date)
  select v::uuid, 'x', '2024-01-01' from ctx where k = 'couple' $$, '42501', null, 'C não escreve no livro');
select ok(not private.can_access_media(pg_temp.caminho('memories/11111111-0000-4000-8000-000000000001/a.jpg'), 'read'), 'C não vê fotos');
select throws_ok($$ select * from public.open_time_capsule((select v::uuid from ctx where k='capsula')) $$,
  '42501', null, 'C não abre cápsulas');

reset role;
select * from finish();
rollback;
