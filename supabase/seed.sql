-- SÓ PARA DESENVOLVIMENTO. Roda em `supabase start` e `supabase db reset`;
-- não vai para o projeto publicado com `supabase db push`.
-- Cria as contas de Yuri e Júlia com a senha de teste "senha123" e abre o livro.
with person (id, email) as (
  values ('11111111-1111-4111-8111-111111111111'::uuid, 'yuri@casal.local'),
         ('22222222-2222-4222-8222-222222222222'::uuid, 'julia@casal.local')
), new_users as (
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data,
    confirmation_token, recovery_token, email_change, email_change_token_new, email_change_token_current,
    phone_change, phone_change_token, reauthentication_token)
  select '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
         extensions.crypt('senha123', extensions.gen_salt('bf')), now(), now(), now(),
         '{"provider":"email","providers":["email"]}', '{}', '', '', '', '', '', '', '', ''
    from person
  on conflict do nothing
  returning id, email
)
insert into auth.identities (provider_id, user_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
select id::text, id, 'email', jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true), now(), now(), now()
  from new_users;

with couple as (
  insert into public.couples (created_by)
  select '11111111-1111-4111-8111-111111111111' where not exists (select 1 from public.couples)
  returning id
)
insert into public.couple_members (couple_id, user_id, role, display_name)
select couple.id, p.user_id, p.role, p.name
  from couple, (values ('11111111-1111-4111-8111-111111111111'::uuid, 'owner', 'Yuri'),
                       ('22222222-2222-4222-8222-222222222222'::uuid, 'partner', 'Júlia')) as p (user_id, role, name);
