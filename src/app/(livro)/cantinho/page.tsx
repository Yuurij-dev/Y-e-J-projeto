import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { FeaturedPhoto } from "@/components/corner/featured-photo";
import { QuotesDialog } from "@/components/corner/quotes";
import { Print } from "@/components/media/print";
import { Divider } from "@/components/ornaments";
import { ButtonLink } from "@/components/ui/button-link";
import { book } from "@/config/book";
import { dreamCategories, dreamStatuses } from "@/config/labels";
import { requireSpace } from "@/lib/auth/session";
import { daysBetween, elapsed, formatDayMonth, formatLongDate, nextAnniversary, plural, todayIn } from "@/lib/dates";
import { RememberButton } from "@/components/memories/remember";
import { listDreams } from "@/lib/dreams/queries";
import { signMedia } from "@/lib/media/sign";
import { countReadyCapsules } from "@/lib/capsules/queries";
import { countUnread } from "@/lib/letters/queries";
import { latestMemories, memoriesOnThisDay } from "@/lib/memories/queries";
import { createClient } from "@/lib/supabase/server";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";

export const metadata: Metadata = { title: "Nosso cantinho" };

async function listQuotes() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("couple_quotes").select("id, content, is_featured").order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error(`Falha ao ler as frases: ${error.message}`);
  return data.map((q) => ({ id: q.id, content: q.content, featured: q.is_featured }));
}

type Space = Awaited<ReturnType<typeof requireSpace>>;

/** A data mais próxima entre o aniversário de namoro e os de vocês dois. */
function nextSpecialDate({ couple, me, partner }: Space, today: string) {
  const years = (n: number) => `${n} ${n === 1 ? "ano" : "anos"}`;
  const candidates = [
    couple.relationship_started_on && { ...nextAnniversary(couple.relationship_started_on, today), of: null },
    ...[me, partner].map((p) => p?.birthday && { ...nextAnniversary(p.birthday, today), of: p.display_name }),
  ].filter((c) => !!c);
  const next = candidates.sort((a, b) => a.date.localeCompare(b.date))[0];
  if (!next) return null;
  return {
    title: next.of ? `Aniversário de ${next.of}` : `${years(next.years)} de namoro`,
    date: next.date, days: daysBetween(today, next.date),
  };
}

const heading = "font-title text-2xl text-wine";
const more = "inline-flex min-h-11 items-center underline underline-offset-4";

export default function CornerPage() {
  return <Suspense fallback={<PageSkeleton />}><CornerContent /></Suspense>;
}

async function CornerContent() {
  const space = await requireSpace();
  const { couple, me, partner } = space;
  const [memories, dreams, quotes, signed, unread, ready, pastDays] = await Promise.all([
    latestMemories(3), listDreams({ open: true, limit: 4 }), listQuotes(),
    signMedia(couple.featured_photo_path ? [couple.featured_photo_path] : []),
    countUnread(), countReadyCapsules(), memoriesOnThisDay(todayIn(couple.timezone)),
  ]);
  const photo = couple.featured_photo_path ? signed.get(couple.featured_photo_path)?.full ?? null : null;
  const today = todayIn(couple.timezone);
  const since = couple.relationship_started_on;
  const days = since ? daysBetween(since, today) : null;
  const together = since ? elapsed(since, today) : null;
  const special = nextSpecialDate(space, today);
  const quote = quotes.find((q) => q.featured) ?? quotes[0];

  return (
    <div className="mx-auto max-w-5xl">
      {(unread > 0 || ready > 0) && (
        <aside aria-label="Para abrir" className="mb-10 grid gap-3 rounded-sm border border-bordeaux/60 bg-parchment/40 p-4 shadow-sm">
          {unread > 0 && (
            <Link href="/cartas" className="group flex min-h-11 items-center gap-3">
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-bordeaux text-lg text-parchment">✉</span>
              <span className="leading-snug">
                <strong className="block text-wine">{unread === 1 ? "Você recebeu uma carta" : `Você recebeu ${unread} cartas`}</strong>
                <span className="text-sm underline-offset-4 group-hover:underline">Ainda não lida. Toque para ler agora.</span>
              </span>
            </Link>
          )}
          {ready > 0 && (
            <Link href="/cartas?aba=capsulas" className="group flex min-h-11 items-center gap-3">
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-bordeaux text-lg text-parchment">⌛</span>
              <span className="leading-snug">
                <strong className="block text-wine">{ready === 1 ? "Uma cápsula do tempo já pode ser aberta" : `${ready} cápsulas do tempo já podem ser abertas`}</strong>
                <span className="text-sm underline-offset-4 group-hover:underline">Toque para abrir.</span>
              </span>
            </Link>
          )}
        </aside>
      )}
      <section className="grid items-center gap-10 md:grid-cols-[1fr_minmax(0,21rem)]">
        <div className="min-w-0">
          <h1 className="font-title text-3xl leading-tight text-balance text-wine sm:text-5xl">Bem-vindo, {me.display_name}</h1>
          <p className="mt-4 font-phrase text-2xl break-words italic">
            Era uma vez... {partner ? `${me.display_name} e ${partner.display_name}` : me.display_name}.
          </p>
          <Divider className="my-7" />
          {days === null ? (
            <div className="grid justify-items-start gap-4">
              <p className="max-w-prose leading-relaxed">Quando a história de vocês começou? Com essa data, o livro passa a contar os dias.</p>
              <ButtonLink href="/ajustes#livro" size="lg">Definir a data</ButtonLink>
            </div>
          ) : (
            <div className="font-phrase text-2xl leading-snug">
              <p className="font-title text-3xl leading-tight text-bordeaux sm:text-4xl" aria-label="Tempo juntos">
                {[together!.years > 0 && plural(together!.years, "ano", "anos"), together!.months > 0 && plural(together!.months, "mês", "meses"), (together!.days > 0 || (!together!.years && !together!.months)) && plural(together!.days, "dia", "dias")]
                  .filter(Boolean).join(", ").replace(/, ([^,]*)$/, " e $1")}
              </p>
              <p className="mt-2">juntos desde {formatLongDate(since!)}, {days === 1 ? "1 dia" : `${days!.toLocaleString("pt-BR")} dias`} no total</p>
            </div>
          )}
          <div className="mt-6"><RememberButton /></div>
          {special && (
            <p className="mt-6 border-l-2 border-bordeaux pl-4 leading-relaxed">
              {special.days === 0 ? <>É hoje: <strong className="text-wine">{special.title}</strong></> : (
                <>{special.days === 1 ? "Falta 1 dia" : `Faltam ${special.days} dias`} para <strong className="text-wine">{special.title}</strong>, em {formatDayMonth(special.date)}</>
              )}
            </p>
          )}
        </div>
        <FeaturedPhoto coupleId={couple.id} url={photo} />
      </section>

      {pastDays.length > 0 && (
        <section aria-labelledby="passado" className="mt-14">
          <h2 id="passado" className={heading}>Hoje no nosso passado</h2>
          <ul className="mt-5 grid gap-6 sm:grid-cols-3">
            {pastDays.map((memory) => {
              const years = Number(todayIn(couple.timezone).slice(0, 4)) - Number(memory.date.slice(0, 4));
              return (
                <li key={memory.id}>
                  <Link href={`/historia/${memory.id}`} className="group flex items-center gap-4 sm:block">
                    {memory.media[0] && <Print square media={memory.media[0]} alt="" className="w-24 shrink-0 sm:mb-4 sm:w-full" />}
                    <span className="min-w-0">
                      <span className="block font-phrase text-lg italic">{years === 1 ? "Há 1 ano" : `Há ${years} anos`}, {formatLongDate(memory.date)}</span>
                      <span className="line-clamp-3 font-title text-lg leading-snug break-words text-wine group-hover:underline group-hover:underline-offset-4">{memory.title}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-label="Uma frase para nós" className="frame-ink mt-16 text-center [--frame:36px] sm:[--frame:56px]">
        <p className="mx-auto max-w-2xl py-3 font-phrase text-2xl leading-snug text-balance break-words whitespace-pre-line italic sm:text-3xl">{quote?.content ?? book.motto}</p>
        <div className="pt-3 pb-1"><QuotesDialog quotes={quotes} /></div>
      </section>

      <div className="mt-16 grid gap-14 lg:grid-cols-[1.5fr_1fr]">
        <section aria-labelledby="ultimas" className="min-w-0">
          <h2 id="ultimas" className={heading}>Últimas memórias</h2>
          {memories.length === 0 ? (
            <div className="mt-4 grid justify-items-start gap-4">
              <p className="leading-relaxed">O primeiro capítulo ainda está em branco.</p>
              <ButtonLink href="/historia/nova" size="lg">Escrever a primeira memória</ButtonLink>
            </div>
          ) : (
            <>
              <ul className="mt-5 grid gap-6 sm:grid-cols-3">
                {memories.map((memory) => (
                  <li key={memory.id}>
                    <Link href={`/historia/${memory.id}`} className="group flex items-center gap-4 sm:block">
                      {memory.media[0] && <Print square media={memory.media[0]} alt="" className="w-24 shrink-0 sm:mb-4 sm:w-full" />}
                      <span className="min-w-0">
                        <span className="block font-phrase text-lg italic">{formatLongDate(memory.date)}</span>
                        <span className="line-clamp-3 font-title text-lg leading-snug break-words text-wine group-hover:underline group-hover:underline-offset-4">{memory.title}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/historia" className={`mt-3 ${more}`}>Ver nossa história</Link>
            </>
          )}
        </section>
        <section aria-labelledby="sonhos" className="min-w-0">
          <h2 id="sonhos" className={heading}>O que ainda queremos viver</h2>
          {dreams.length === 0 ? (
            <div className="mt-4 grid justify-items-start gap-4">
              <p className="leading-relaxed">As páginas do futuro esperam por vocês.</p>
              <ButtonLink href="/sonhos" size="lg" variant="outline">Escrever um sonho</ButtonLink>
            </div>
          ) : (
            <>
              <ul className="mt-3 divide-y divide-gold-ink/40">
                {dreams.map((dream) => (
                  <li key={dream.id} className="py-3">
                    <p className="font-phrase text-xl leading-snug break-words text-wine">{dream.title}</p>
                    <p className="text-sm">{dreamCategories[dream.category]}{dream.status === "planning" && `, ${dreamStatuses.planning.toLowerCase()}`}</p>
                  </li>
                ))}
              </ul>
              <Link href="/sonhos" className={more}>Ver nossos sonhos</Link>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
