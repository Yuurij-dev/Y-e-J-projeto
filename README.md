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

Os e-mails locais (confirmação e senha) não saem do computador: leia-os em http://127.0.0.1:54324.

| Comando | O que faz |
| --- | --- |
| `pnpm test` | Testes unitários |
| `pnpm test:db` | Testes de segurança do banco (RLS, convites, cartas, cápsulas, arquivos) |
| `pnpm typecheck` / `pnpm lint` | Checagem de tipos e de código |
| `pnpm db:types` | Regera `src/lib/supabase/database.types.ts` depois de mudar o banco |

## Como o acesso funciona

1. A primeira pessoa cria a conta e começa o livro. Só pode existir um livro por instalação.
2. Ela gera um convite: link de uso único, válido por 7 dias. O banco guarda só o hash.
3. A segunda pessoa aceita e o livro se fecha em dois autores.

Quem não é membro pode até criar uma conta, mas não lê nem grava nada. A garantia está na RLS do
banco; o `src/proxy.ts` e o `requireSpace()` só cuidam da navegação. O app não usa chave privilegiada.

- **Cartas:** visíveis ao autor e ao destinatário; aos dois, se compartilhadas. Só o autor edita.
- **Cápsulas:** o conteúdo só sai por `open_time_capsule()`, que recusa antes da data. Fotos seguem a mesma regra.
- **Arquivos:** bucket privado `mundinho`, caminho `{casal}/{área}/{registro}/{arquivo}`, lido por URL assinada.

## Organização

```
src/app/(porta)     entrar, criar conta, convite, recuperar senha, começar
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
3. Em Authentication, mantenha a confirmação de e-mail ligada, use senha mínima de 8 caracteres e
   configure um SMTP próprio (o embutido tem limite baixo de envios).
4. Na Vercel, configure as três variáveis de `.env.example`.
5. **Crie o livro logo após publicar**: a primeira conta a fazer isso fica com ele.
   Depois que os dois entrarem, desligue novos cadastros em Authentication.

## Fases

- [x] 1. Fundação: identidade visual, banco, segurança e autenticação
- [ ] 2. Experiência principal: abertura do livro, dashboard, memórias, fotos e sonhos
- [ ] 3. Planejamento: metas, calendário, mapa e roleta
- [ ] 4. Experiências especiais: cartas, cápsulas e "Hoje no nosso passado"
- [ ] 5. Finalização e deploy

Pendência conhecida para a fase 4: ao apagar uma cápsula ainda selada, as fotos dela continuam no
armazenamento, inacessíveis, porque nem o criador pode listá-las. Será preciso uma limpeza no servidor.
