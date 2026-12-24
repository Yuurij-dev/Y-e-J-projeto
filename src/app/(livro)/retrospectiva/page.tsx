import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Filters, hrefBuilder } from "@/components/book/filters";
import { Print } from "@/components/media/print";
import { Divider, OpenBook } from "@/components/ornaments";
import { ButtonLink } from "@/components/ui/button-link";
import { memoryCategories } from "@/config/labels";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";
import { requireSpace } from "@/lib/auth/session";
import { formatDayMonth, formatLongDate, monthName, plural } from "@/lib/dates";
import { loadRetrospective, loadYear } from "@/lib/retrospective/queries";

export const metadata: Metadata = { title: "Nossa retrospectiva" };

export default function RetrospectivePage(props: PageProps<"/retrospectiva">) {
  return <Suspense fallback={<PageSkeleton />}><RetrospectiveContent {...props} /></Suspense>;
}

function Figure({ value, label }: { value: number; label: string }) {
  return (
    <div className="border-t border-gold-ink/60 pt-3">
      <p className="font-title text-4xl text-bordeaux sm:text-5xl">{value.toLocaleString("pt-BR")}</p>
      <p className="font-phrase text-xl italic">{label}</p>
    </div>
  );
}

async function RetrospectiveContent({ searchParams }: PageProps<"/retrospectiva">) {
  await requireSpace();
  const params = await searchParams;
  const { totals, years, perYear, specialDates } = await loadRetrospective();
  const wanted = Number(Array.isArray(params.ano) ? params.ano[0] : params.ano);
  const year = years.includes(wanted) ? wanted : undefined;
  const href = hrefBuilder("/retrospectiva", {});
  const peak = Math.max(1, ...[...perYear.values()].map((y) => y.memories));

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-title text-3xl text-wine sm:text-5xl">Nossa retrospectiva</h1>
      <Divider className="my-6" />

      {totals.memories === 0 ? (
        <div className="mx-auto grid max-w-lg justify-items-center gap-5 py-10 text-center">
          <OpenBook className="w-64 text-bordeaux [--book-fill:#f5ebdd]" />
          <h2 className="font-title text-2xl text-wine">Ainda não há o que recordar</h2>
          <p className="leading-relaxed">Esta página se escreve sozinha: cada memória, foto e carta que vocês guardam entra aqui, com os números de verdade.</p>
          <ButtonLink href="/historia/nova" size="lg">Escrever a primeira memória</ButtonLink>
        </div>
      ) : (
        <>
          <Filters label="Período" choices={[
            { label: "Tudo", href: href({}), active: !year },
            ...years.map((y) => ({ label: String(y), href: href({ ano: String(y) }), active: y === year })),
          ]} />

          {year ? <YearView year={year} stats={perYear.get(year)!} specialDates={specialDates} /> : (
            <>
              <section aria-label="Em números" className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
                <Figure value={totals.memories} label={totals.memories === 1 ? "memória" : "memórias"} />
                <Figure value={totals.photos} label={totals.photos === 1 ? "fotografia" : "fotografias"} />
                <Figure value={totals.videos} label={totals.videos === 1 ? "vídeo" : "vídeos"} />
                <Figure value={totals.letters} label={totals.letters === 1 ? "carta" : "cartas"} />
                <Figure value={totals.capsules} label={totals.capsules === 1 ? "cápsula do tempo" : "cápsulas do tempo"} />
                <Figure value={totals.places} label={`${totals.places === 1 ? "lugar" : "lugares"} no mapa (${totals.visited} já visitado${totals.visited === 1 ? "" : "s"})`} />
              </section>
              <p className="mt-3 text-sm">As cartas contam só as que você pode ler: as privadas da outra pessoa não entram.</p>

              <section aria-labelledby="por-ano" className="mt-14">
                <h2 id="por-ano" className="font-title text-2xl text-wine">Momentos por ano</h2>
                <ol className="mt-5 grid gap-3">
                  {years.map((y) => {
                    const n = perYear.get(y)!.memories;
                    return (
                      <li key={y}>
                        <Link href={href({ ano: String(y) })} className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 sm:grid-cols-[4.5rem_1fr_auto]">
                          <span className="font-title text-lg text-bordeaux group-hover:underline">{y}</span>
                          <span aria-hidden="true" className="block h-3 bg-bordeaux/80" style={{ width: `${Math.max(4, (n / peak) * 100)}%` }} />
                          <span className="font-phrase text-lg">{plural(n, "memória", "memórias")}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </section>

              <SpecialDates dates={specialDates} />
            </>
          )}
        </>
      )}
    </div>
  );
}

async function YearView({ year, stats, specialDates }: {
  year: number; stats: { memories: number; photos: number; videos: number; months: number[]; places: Set<string> }; specialDates: Awaited<ReturnType<typeof loadRetrospective>>["specialDates"];
}) {
  const memories = await loadYear(year);
  const highlights = memories.flatMap((m) => m.media.slice(0, 1).map((media) => ({ media, memory: m }))).slice(0, 9);
  const top = Math.max(1, ...stats.months);
  const places = [...stats.places];
  const dates = specialDates.filter((d) => d.date.startsWith(String(year)) || d.yearly).map((d) => ({ ...d, date: `${year}-${d.date.slice(5)}` }));

  return (
    <div className="mt-8">
      <p className="font-phrase text-2xl leading-snug italic">
        Em {year}, vocês guardaram {plural(stats.memories, "memória", "memórias")}
        {stats.photos > 0 && <>, {plural(stats.photos, "fotografia", "fotografias")}</>}
        {stats.videos > 0 && <> e {plural(stats.videos, "vídeo", "vídeos")}</>}.
      </p>

      <section aria-labelledby="mes-a-mes" className="mt-10">
        <h2 id="mes-a-mes" className="font-title text-2xl text-wine">Mês a mês</h2>
        <ol className="mt-5 grid grid-cols-6 items-end gap-2 sm:gap-3">
          {stats.months.map((n, i) => (
            <li key={i} className="grid justify-items-center gap-1 text-center">
              <span className="font-phrase text-lg">{n || ""}</span>
              <span aria-hidden="true" className="block w-full bg-bordeaux/80" style={{ height: `${n ? Math.max(8, (n / top) * 72) : 2}px`, opacity: n ? 1 : 0.35 }} />
              <span className="text-xs sm:text-sm">{monthName(i + 1).slice(0, 3)}<span className="sr-only">{monthName(i + 1)}: {plural(n, "memória", "memórias")}</span></span>
            </li>
          ))}
        </ol>
      </section>

      {highlights.length > 0 && (
        <section aria-labelledby="fotos" className="mt-12">
          <h2 id="fotos" className="font-title text-2xl text-wine">Fotografias do ano</h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {highlights.map(({ media, memory }, i) => (
              <li key={memory.id} className={i % 2 ? "rotate-1" : "-rotate-1"}>
                <Link href={`/historia/${memory.id}`} aria-label={memory.title}><Print media={media} alt="" square /></Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="acontecimentos" className="mt-12">
        <h2 id="acontecimentos" className="font-title text-2xl text-wine">Acontecimentos</h2>
        <ol className="mt-5 grid gap-5 border-l border-gold-ink pl-6">
          {memories.map((m) => (
            <li key={m.id}>
              <p className="font-phrase text-lg italic">{formatDayMonth(m.date)}{m.location && `, ${m.location}`}</p>
              <Link href={`/historia/${m.id}`} className="font-title text-xl text-wine hover:underline hover:underline-offset-4">{m.title}</Link>
              <p className="text-sm">{memoryCategories[m.category]}</p>
            </li>
          ))}
        </ol>
      </section>

      {places.length > 0 && (
        <section aria-labelledby="lugares" className="mt-12">
          <h2 id="lugares" className="font-title text-2xl text-wine">Lugares</h2>
          <p className="mt-3 leading-relaxed">{places.join(", ")}.</p>
        </section>
      )}
      <SpecialDates dates={dates} year={year} />
    </div>
  );
}

function SpecialDates({ dates, year }: { dates: { id: string; title: string; date: string; yearly: boolean }[]; year?: number }) {
  if (!dates.length) return null;
  const sorted = [...dates].sort((a, b) => (year ? a.date.slice(5).localeCompare(b.date.slice(5)) : a.date.localeCompare(b.date)));
  return (
    <section aria-labelledby="datas" className="mt-14">
      <h2 id="datas" className="font-title text-2xl text-wine">Datas importantes</h2>
      <ul className="mt-5 grid gap-3">
        {sorted.map((d) => (
          <li key={d.id} className="font-phrase text-xl">
            <span className="italic">{year ? formatDayMonth(d.date) : formatLongDate(d.date)}</span>, {d.title}
            {d.yearly && !year && <span className="text-base"> (todo ano)</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
