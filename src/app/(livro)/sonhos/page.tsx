import { ChapterVignette } from "@/components/characters";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Filters, hrefBuilder } from "@/components/book/filters";
import { DreamDialog } from "@/components/dreams/dream-dialog";
import { CelebrationProvider, DreamProgress } from "@/components/dreams/dream-progress";
import { ConfirmDelete } from "@/components/form/confirm-delete";
import { Print } from "@/components/media/print";
import { Divider, MapCompass } from "@/components/ornaments";
import { dreamCategories, dreamPriorities, dreamStatuses, isKey, keysOf } from "@/config/labels";
import { requireSpace } from "@/lib/auth/session";
import { formatLongDate, todayIn } from "@/lib/dates";
import { deleteDream } from "@/lib/dreams/actions";
import { listDreams, type Dream } from "@/lib/dreams/queries";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";

export const metadata: Metadata = { title: "Nossos sonhos" };

export default function DreamsPage(props: PageProps<"/sonhos">) {
  return <Suspense fallback={<PageSkeleton />}><DreamsContent {...props} /></Suspense>;
}

async function DreamsContent({ searchParams }: PageProps<"/sonhos">) {
  const { couple } = await requireSpace();
  const params = await searchParams;
  const category = isKey(dreamCategories, params.categoria) ? params.categoria : undefined;
  const dreams = await listDreams({ category });
  const href = hrefBuilder("/sonhos", {});
  const today = todayIn(couple.timezone);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="font-title text-3xl text-wine sm:text-5xl">Nossos sonhos</h1>
        <ChapterVignette scene="mapa" />
        {(dreams.length > 0 || category) && <DreamDialog coupleId={couple.id} />}
      </div>
      <Divider className="my-6" />
      <CelebrationProvider>
        {dreams.length === 0 && !category ? (
          <div className="mx-auto grid max-w-lg justify-items-center gap-5 py-10 text-center">
            <MapCompass className="w-64 text-bordeaux [--book-fill:#f5ebdd]" />
            <h2 className="font-title text-2xl text-wine">As páginas do futuro</h2>
            <p className="leading-relaxed">Uma viagem, um restaurante, uma loucura. Escrevam aqui tudo o que ainda querem viver juntos.</p>
            <DreamDialog coupleId={couple.id} />
          </div>
        ) : (
          <>
            <div className="mb-10 border-b border-gold-ink/50 pb-3">
              <Filters label="Filtrar por categoria" choices={[
                { label: "Todos", href: "/sonhos", active: !category },
                ...keysOf(dreamCategories).map((key) => ({ label: dreamCategories[key], href: href({ categoria: key }), active: key === category })),
              ]} />
            </div>
            {dreams.length === 0 && <p className="font-phrase text-2xl italic">Nenhum sonho nessa categoria ainda.</p>}
            {(["planning", "wish", "done"] as const).map((status) => {
              const items = dreams.filter((d) => d.status === status);
              return items.length > 0 && (
                <section key={status} aria-labelledby={`sonhos-${status}`} className="mb-14">
                  <h2 id={`sonhos-${status}`} className="mb-2 font-title text-2xl text-bordeaux">{dreamStatuses[status]}</h2>
                  <ul className="divide-y divide-gold-ink/40">
                    {items.map((dream) => <DreamEntry key={dream.id} dream={dream} coupleId={couple.id} today={today} />)}
                  </ul>
                </section>
              );
            })}
          </>
        )}
      </CelebrationProvider>
    </div>
  );
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function DreamEntry({ dream, coupleId, today }: { dream: Dream; coupleId: string; today: string }) {
  const details = [
    dreamCategories[dream.category],
    dream.status !== "done" && dream.priority && dreamPriorities[dream.priority].toLowerCase(),
    dream.cost !== null && `cerca de ${brl.format(dream.cost)}`,
  ].filter(Boolean).join(", ");
  return (
    <li className="grid gap-5 py-7 sm:grid-cols-[1fr_auto]">
      <div className="min-w-0">
        <h3 className="font-phrase text-3xl leading-tight break-words text-wine">{dream.title}</h3>
        <p className="mt-1 text-sm">{details}</p>
        {dream.description && <p className="mt-3 max-w-prose leading-relaxed break-words whitespace-pre-line">{dream.description}</p>}
        {dream.achievedOn && <p className="mt-3 font-phrase text-xl italic">Realizado em {formatLongDate(dream.achievedOn)}</p>}
        {dream.status === "done" && dream.memoryId && (
          <Link href={`/historia/${dream.memoryId}`} className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4">Ver a memória deste dia</Link>
        )}
        {dream.status === "done" && dream.report && (
          <p className="mt-2 max-w-prose border-l-2 border-bordeaux pl-4 leading-relaxed break-words whitespace-pre-line">{dream.report}</p>
        )}
        <div className="mt-4 -ml-1 flex flex-wrap gap-2">
          <DreamProgress dream={dream} today={today} coupleId={coupleId} />
          <DreamDialog coupleId={coupleId} dream={dream} />
          <ConfirmDelete action={deleteDream.bind(null, dream.id)} title="Apagar este sonho?"
            description="Ele some da lista de vocês dois. Não dá para desfazer." confirm="Apagar sonho" />
        </div>
      </div>
      {dream.image && (
        <Print square media={{ type: "image", thumb: dream.image, width: null, height: null }} alt="" className="w-40 rotate-2 self-start justify-self-start sm:w-44" />
      )}
    </li>
  );
}
