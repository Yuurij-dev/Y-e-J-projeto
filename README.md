# Nosso Mundinho

O livro digital e privado de Yuri e Júlia. Next.js 16, Supabase e Tailwind CSS 4.

## Rodar no computador

Requisitos: Node 24, pnpm e Docker Desktop aberto.

```bash
pnpm install
pnpm db:start                 # sobe o Supabase local e aplica as migrations
cp .env.example .env.local    # cole a PUBLISHABLE_KEY mostrada por db:start
pnpm dev                      # http://localhost:3000
```

Entre como Yuri ou Júlia com a senha de teste `senha123` (criada por `supabase/seed.sql`, só no
computador). Os e-mails de recuperação de senha locais aparecem em http://127.0.0.1:54324.

| Comando | O que faz |
| --- | --- |
| `pnpm test` | Testes unitários |
| `pnpm test:db` | Testes de segurança do banco (RLS, convites, cartas, cápsulas, arquivos) |
| `pnpm typecheck` / `pnpm lint` | Checagem de tipos e de código |
| `pnpm db:types` | Regera `src/lib/supabase/database.types.ts` depois de mudar o banco |

## Como o acesso funciona

Existem só duas contas, Yuri e Júlia. A tela de entrada pergunta quem é e pede a senha; o e-mail de cada
um fica em variáveis do servidor (`YURI_EMAIL`, `JULIA_EMAIL`). Não há cadastro, e o Supabase recusa contas novas.

Uma conta que não seja membro do livro não lê nem grava nada. A garantia está na RLS do
banco; o `src/proxy.ts` e o `requireSpace()` só cuidam da navegação. O app não usa chave privilegiada.

- **Cartas:** visíveis ao autor e ao destinatário; aos dois, se compartilhadas. Só o autor edita.
- **Cápsulas:** o conteúdo só sai por `open_time_capsule()`, que recusa antes da data. Fotos seguem a mesma regra.
- **Arquivos:** bucket privado `mundinho`, caminho `{casal}/{área}/{registro}/{arquivo}`, lido por URL assinada
  de uma hora. O navegador reduz cada foto, remove os metadados (inclusive o GPS) e envia também uma
  versão pequena, `nome.p.webp`. As fotos não passam pelo otimizador do Next, que guardaria cópias públicas.

## Organização

```
src/app/(porta)     entrar, recuperar senha, nova senha
src/app/(livro)     páginas privadas
src/components      ui (shadcn), ornaments (ilustrações), book, auth
src/config/book.ts  textos de identidade e sumário dos capítulos
src/lib             sessão, ações, datas, clientes Supabase
supabase            migrations e testes de segurança
```

As cores vêm da classe `.paper` (pergaminho) ou da raiz (vinho escuro); os componentes se adaptam.
Para abrir um capítulo no sumário, dê a ele um `href` em `src/config/book.ts`.

## Publicar

1. Crie um projeto no Supabase e rode `pnpm supabase link` e `pnpm supabase db push`.
2. Em Authentication > URL Configuration, defina a Site URL e adicione `https://SEU-DOMINIO/**` aos redirects.
3. Em Authentication, **desligue novos cadastros** e configure um SMTP próprio, para a recuperação de senha.
4. Em Authentication > Users, crie as duas contas com os e-mails reais, já confirmados, e **senhas fortes e
   diferentes**. A `senha123` é só para testes: na internet, a senha é a única coisa que protege o livro.
5. No SQL Editor, abra o livro, trocando os e-mails:

   ```sql
   with c as (
     insert into public.couples (created_by)
     select id from auth.users where email = 'EMAIL_DO_YURI' returning id
   )
   insert into public.couple_members (couple_id, user_id, role, display_name)
   select c.id, u.id, p.role, p.name
     from c, auth.users u
     join (values ('EMAIL_DO_YURI', 'owner', 'Yuri'), ('EMAIL_DA_JULIA', 'partner', 'Júlia')) p (email, role, name)
       on p.email = u.email;
   ```
6. Na Vercel, configure as variáveis de `.env.example`, com os mesmos dois e-mails.

## Fases

- [x] 1. Fundação: identidade visual, banco, segurança e autenticação
- [x] 2. Experiência principal: abertura do livro, dashboard, memórias, fotos e sonhos
- [ ] 3. Planejamento: metas, calendário, mapa e roleta
- [ ] 4. Experiências especiais: cartas, cápsulas e "Hoje no nosso passado"
- [ ] 5. Finalização e deploy

Pendência conhecida para a fase 4: ao apagar uma cápsula ainda selada, as fotos dela continuam no
armazenamento, inacessíveis, porque nem o criador pode listá-las. Será preciso uma limpeza no servidor.
