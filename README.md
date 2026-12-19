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

## Capítulos da fase 3

- **Nossas conquistas** (`/conquistas`): metas com barra de progresso, histórico de cada atualização, prazo,
  pausa e conclusão aos 100% (o banco conclui a meta). Filtros por situação e categoria.
- **Nosso calendário** (`/calendario`): grade do mês e lista das próximas datas, com contagem regressiva, tipos,
  repetição anual e lembrete opcional ("Para lembrar"). Entram sozinhos o dia do namoro, os aniversários dos dois
  (informados em Ajustes) e os encontros planejados. A lógica de repetição fica em `src/lib/calendar/occurrences.ts`, com testes.
- **Nossos encontros** (`/encontros`): roleta com filtros de tipo, gasto, lugar e duração. As ideias iniciais vêm da
  migração (`private.seed_date_ideas`); vocês escrevem as suas. Um encontro sorteado vira planejado (com data
  opcional), depois "já fizemos", e pode virar uma memória em Nossa história.
- **Nosso mapa** (`/mapa`): Leaflet com OpenStreetMap. Marcador dourado cheio para os lugares visitados e vazado,
  tracejado, para os desejados; uma estrela marca os favoritos. A ficha do lugar mostra fotos privadas (URL
  assinada) e as memórias ligadas a ele; no formulário da memória há o seletor "Lugar do nosso mapa".

Duas coisas do mapa vão para fora do site, só quando alguém usa: os blocos do mapa vêm de `tile.openstreetmap.org`
e a busca de endereços usa o Nominatim. As duas pedem a origem do site no cabeçalho `Referer` (a política de uso do
OpenStreetMap exige), por isso essas chamadas usam `referrerPolicy: "strict-origin-when-cross-origin"`. O endereço
completo das páginas nunca sai, e as fotos e dados do livro não passam por lá. Para uso intenso, troque por um servidor
de blocos próprio ou pago.

## Capítulos da fase 4

- **Nossas cartas** (`/cartas`): cada carta vai de uma pessoa para a outra (o destinatário é definido no servidor).
  Só quem escreveu e quem recebe a leem (RLS). Quando a outra pessoa abre, a carta fica marcada como lida e deixa de
  poder ser editada. Fotos opcionais, em armazenamento privado.
- **Cápsulas do tempo** (`/cartas?aba=capsulas`): o conteúdo e as fotos ficam selados no banco até a data. A data é
  validada no servidor (`create_time_capsule`, no fuso do casal) e o conteúdo só sai por `open_time_capsule`, que
  recusa antes do dia. Nem quem criou consegue ler antes. Só dá para desfazer enquanto selada.
- **Hoje no nosso passado**: no cantinho, as memórias do mesmo dia e mês em anos anteriores.
- **Sonhos → memórias**: ao marcar um sonho como realizado dá para criar a memória (com fotos) em Nossa história;
  o sonho passa a apontar para ela.
- O cantinho avisa quando há carta ainda não lida ou cápsula pronta para abrir.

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
6. Na Vercel, configure as variáveis de `.env.example`, com os mesmos dois e-mails. `SUPABASE_SECRET_KEY` (chave
   "secret" do projeto) deve ficar como **Sensitive** e nunca ganhar o prefixo `NEXT_PUBLIC_`.
7. Faça o deploy e confira: entrar como Yuri e como Júlia, enviar uma foto, selar e desfazer uma cápsula.

Não existem pastas nem dados de exemplo em produção: o livro começa vazio.

## Yuri e Júlia (personagens)

- `src/components/characters/`: `YuriCharacter`, `JuliaCharacter`, `CoupleCharacters`, `CharacterScene` (13 cenas) e `ChapterVignette`.
  O desenho de cada um fica em um só arquivo (`figure.tsx`); as cenas só combinam poses e objetos, então rosto, cabelo, pele e roupas não mudam de uma página para outra.
- São ilustrações vetoriais (SVG) animadas com Motion: piscar, respirar, mexer a cabeça e o cabelo, acenar e caminhar. Com `prefers-reduced-motion` ficam paradas.
- A página `/personagens` mostra o modelo e todas as cenas.
- Os desenhos foram feitos a partir da descrição em texto; **nenhuma fotografia foi usada como referência**. Para um parecido maior, ou para 3D, é preciso um ilustrador ou uma ferramenta de imagem com as fotos.

## Verificação (fase 5)

- `pnpm check` roda tipos, lint e testes; `pnpm test:db` roda os 68 testes de segurança do banco (RLS, cartas, cápsulas, storage).
- Testado em navegador real (Chrome) com as duas contas, em 320, 390, 820 e 1280 px, sem rolagem horizontal, com
  `prefers-reduced-motion`. Dois usuários diferentes conferiram que cartas, cápsulas e fotos respeitam as permissões.
- `.github/workflows/ci.yml` repete essas verificações a cada push. Ele foi escrito mas **não foi executado** ainda.
- A política de segurança de conteúdo (CSP) hoje só limita iframes, `base` e `object`. Endurecer mais exige liberar
  os mapas do OpenStreetMap, o endereço do Supabase e imagens `blob:`/`data:`.

## Fases

- [x] 1. Fundação: identidade visual, banco, segurança e autenticação
- [x] 2. Experiência principal: abertura do livro, dashboard, memórias, fotos e sonhos
- [x] 3. Planejamento: metas, calendário, mapa e roleta
- [x] 4. Experiências especiais: cartas, cápsulas e "Hoje no nosso passado"
- [x] 5. Finalização e deploy

Pendência da fase 4, resolvida: ao desfazer uma cápsula selada, o servidor apaga as fotos com a chave secreta
(`SUPABASE_SECRET_KEY`), porque o armazenamento só apaga o que a pessoa enxerga, e a cápsula selada esconde as
fotos até de quem a criou. O banco autoriza a exclusão antes (`delete_time_capsule`); a chave só existe no servidor.
