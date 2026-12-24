import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Filters, hrefBuilder } from "@/components/book/filters";
import { PhotoAlbum } from "@/components/media/lightbox";
import { Print } from "@/components/media/print";
import { FavoriteButton } from "@/components/memories/favorite-button";
import { Divider, OpenBook } from "@/components/ornaments";
import { ButtonLink } from "@/components/ui/button-link";
import { isKey, keysOf, memoryCategories } from "@/config/labels";
import { requireSpace } from "@/lib/auth/session";
import { formatDayMonth, monthName } from "@/lib/dates";
import { RememberButton } from "@/components/memories/remember";
import { listMemories, memoryYears, type Memory } from "@/lib/memories/queries";
import { cn } from "@/lib/utils";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";

export const metadata: Metadata = { title: "Nossa história" };
const PAGE = 24;

export default function HistoryPage(props: PageProps<"/historia">) {
  return <Suspense fallback={<PageSkeleton />}><HistoryContent {...props} /></Suspense>;
}

async function HistoryContent({ searchParams }: PageProps<"/historia">) {
  await requireSpace();
  const params = await searchParams;
  const category = isKey(memoryCategories, params.categoria) ? params.categoria : undefined;
  const favorites = params.favoritas === "1";
  const newestFirst = params.ordem === "recentes";
  const gallery = params.ver === "galeria";
  const years = await memoryYears();
  const yearParam = Number(params.ano);
  const year = years.includes(yearParam) ? yearParam : undefined;
  const monthParam = Number(params.mes);
  const month = year && Number.isInteger(monthParam) && monthParam >= 1 && monthParam <= 12 ? monthParam : undefined;
  const limit = Math.min(Math.max(Number(params.ate) || PAGE, PAGE), 960);
  const { memories, total } = await listMemories({ category, favorites, newestFirst, limit, year, month }, gallery ? undefined : 3);
  const href = hrefBuilder("/historia", {
    ver: gallery ? "galeria" : undefined, categoria: category, favoritas: favorites ? "1" : undefined, ano: year ? String(year) : undefined, mes: month ? String(month) : undefined, ordem: newestFirst ? "recentes" : undefined,
  });
  const filtered = Boolean(category || favorites || year);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="font-title text-3xl text-wine sm:text-5xl">Nossa história</h1>
        {(total > 0 || filtered) && (
          <div className="flex flex-wrap gap-3">
            <RememberButton />
            <ButtonLink href="/historia/nova" size="lg">Escrever memória</ButtonLink>
          </div>
        )}
      </div>
      <Divider className="my-6" />

      {total === 0 && !filtered ? <FirstChapter /> : (
        <>
          <div className="mb-10 border-b border-gold-ink/50 pb-3">
            <div className="flex flex-wrap justify-between gap-x-10">
              <Filters label="Modo de ver" choices={[
                { label: "Linha do tempo", href: href({ ver: undefined }), active: !gallery },
                { label: "Galeria", href: href({ ver: "galeria" }), active: gallery },
              ]} />
              <Filters label="Ordem" choices={[
                { label: "Do começo", href: href({ ordem: undefined }), active: !newestFirst },
                { label: "Mais recentes", href: href({ ordem: "recentes" }), active: newestFirst },
              ]} />
            </div>
            {years.length > 0 && (
              <Filters label="Ano" choices={[
                { label: "Todos os anos", href: href({ ano: undefined, mes: undefined }), active: !year },
                ...years.map((y) => ({ label: String(y), href: href({ ano: String(y), mes: undefined }), active: y === year })),
              ]} />
            )}
            {year && (
              <Filters label="Mês" choices={[
                { label: "O ano todo", href: href({ mes: undefined }), active: !month },
                ...Array.from({ length: 12 }, (_, i) => ({ label: monthName(i + 1).replace(/^./, (c) => c.toUpperCase()), href: href({ mes: String(i + 1) }), active: month === i + 1 })),
              ]} />
            )}
            <Filters label="Filtrar" choices={[
              { label: "Todas", href: href({ categoria: undefined, favoritas: undefined, ano: undefined, mes: undefined }), active: !filtered },
              { label: "Favoritas", href: href({ favoritas: favorites ? undefined : "1" }), active: favorites },
              ...keysOf(memoryCategories).map((key) => ({
                label: memoryCategories[key], href: href({ categoria: key === category ? undefined : key }), active: key === category,
              })),
            ]} />
          </div>
          {memories.length === 0 ? <p className="font-phrase text-2xl italic">Nenhuma memória com esse filtro ainda.</p>
            : gallery ? <Gallery memories={memories} /> : <Timeline memories={memories} />}
          {total > memories.length && (
            <div className="mt-12 text-center">
              <ButtonLink href={href({ ate: String(limit + PAGE) })} scroll={false} size="lg" variant="outline">Ver mais memórias</ButtonLink>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function FirstChapter() {
  return (
    <div className="mx-auto grid max-w-lg justify-items-center gap-5 py-10 text-center">
      <OpenBook className="w-64 text-bordeaux [--book-fill:#f5ebdd]" />
      <h2 className="font-title text-2xl text-wine">O primeiro capítulo é de vocês</h2>
      <p className="leading-relaxed">Como se conheceram, uma viagem, uma terça-feira qualquer. Escrevam a primeira memória e a linha do tempo começa aqui.</p>
      <ButtonLink href="/historia/nova" size="lg">Escrever a primeira memória</ButtonLink>
    </div>
  );
}

const TILT = ["-rotate-2", "rotate-2", "-rotate-1"];

function Timeline({ memories }: { memories: Memory[] }) {
  const years = new Map<string, Memory[]>();
  for (const memory of memories) {
    const year = memory.date.slice(0, 4);
    years.set(year, [...(years.get(year) ?? []), memory]);
  }
  return (
    <div className="grid gap-14">
      {[...years].map(([year, items]) => (
        <section key={year} aria-labelledby={`ano-${year}`}>
          <h2 id={`ano-${year}`} className="mb-6 font-title text-4xl text-bordeaux">{year}</h2>
          <ol className="grid gap-12 border-l border-gold-ink pl-6 sm:pl-10">
            {items.map((memory) => (
              <li key={memory.id} className="relative">
                <span aria-hidden="true" className="absolute top-2 -left-[calc(1.5rem+0.36rem)] size-2.5 rotate-45 bg-bordeaux sm:-left-[calc(2.5rem+0.36rem)]" />
                <article className="grid gap-6 md:grid-cols-[1fr_15rem]">
                  <div className="min-w-0">
                    <p className="font-phrase text-xl italic">{formatDayMonth(memory.date)}{memory.location && `, ${memory.location}`}</p>
                    <div className="flex items-start gap-1">
                      <h3 className="min-w-0 font-title text-xl leading-snug break-words text-wine sm:text-2xl">
                        <Link href={`/historia/${memory.id}`} className="hover:text-bordeaux hover:underline hover:decoration-1 hover:underline-offset-6">{memory.title}</Link>
                      </h3>
                      <span className="-mt-1.5"><FavoriteButton id={memory.id} favorite={memory.favorite} title={memory.title} /></span>
                    </div>
                    {memory.description && <p className="mt-2 line-clamp-4 leading-relaxed whitespace-pre-line">{memory.description}</p>}
                    <p className="mt-3 text-sm">{memoryCategories[memory.category]}</p>
                  </div>
                  {memory.media.length > 0 && (
                    <Link href={`/historia/${memory.id}`} tabIndex={-1} aria-hidden="true" className="flex w-56 max-w-full items-start md:w-full">
                      {memory.media.map((media, i) => (
                        <Print key={media.id} square media={media} alt=""
                          className={cn("shrink-0", TILT[i], memory.media.length === 1 ? "w-3/4" : "w-[58%]", i > 0 && "-ml-[37%] mt-5", i > 1 && "mt-10")} />
                      ))}
                    </Link>
                  )}
                </article>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Gallery({ memories }: { memories: Memory[] }) {
  const items = memories.flatMap((memory) => memory.media.map((media) => ({ ...media, title: memory.title, href: `/historia/${memory.id}` })));
  if (!items.length) return <p className="font-phrase text-2xl italic">Estas memórias ainda não têm fotografias.</p>;
  return <PhotoAlbum items={items} />;
}
