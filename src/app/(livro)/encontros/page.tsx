import { ChapterVignette } from "@/components/characters";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmDelete } from "@/components/form/confirm-delete";
import { HistoryActions } from "@/components/encontros/history-actions";
import { IdeaDialog } from "@/components/encontros/idea-dialog";
import { Roulette } from "@/components/encontros/roulette";
import { Divider } from "@/components/ornaments";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";
import { dateBudgets, dateCategories, dateDurations, dateSettings } from "@/config/labels";
import { requireSpace } from "@/lib/auth/session";
import { formatLongDate, todayIn } from "@/lib/dates";
import { deleteIdea } from "@/lib/encontros/actions";
import { listHistory, listIdeas, type HistoryEntry } from "@/lib/encontros/queries";

export const metadata: Metadata = { title: "Nossos encontros" };

export default function DatesPage() {
  return <Suspense fallback={<PageSkeleton />}><DatesContent /></Suspense>;
}

async function DatesContent() {
  const { couple } = await requireSpace();
  const [ideas, history] = await Promise.all([listIdeas(), listHistory()]);
  const custom = ideas.filter((i) => i.custom);
  const today = todayIn(couple.timezone);
  const planned = history.filter((h) => h.status === "planned");
  const done = history.filter((h) => h.status === "done").sort((a, b) => (b.doneOn ?? "").localeCompare(a.doneOn ?? ""));

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-end justify-between gap-5">
        <h1 className="font-title text-3xl text-wine sm:text-5xl">Nossos encontros</h1>
        <ChapterVignette scene="roleta" />
      </div>
      <Divider className="my-6" />
      <Roulette ideas={ideas} />

      <div className="mt-16 grid gap-14 lg:grid-cols-2">
        <section aria-labelledby="planejados" className="min-w-0">
          <h2 id="planejados" className="font-title text-2xl text-bordeaux">Planejados</h2>
          {planned.length === 0
            ? <p className="mt-3 leading-relaxed">Nenhum encontro marcado. Gire a roleta e guarde o que gostarem.</p>
            : <ul className="mt-2 divide-y divide-gold-ink/40">{planned.map((h) => <Entry key={h.id} entry={h} today={today} />)}</ul>}
        </section>
        <section aria-labelledby="vividos" className="min-w-0">
          <h2 id="vividos" className="font-title text-2xl text-bordeaux">Já vividos</h2>
          {done.length === 0
            ? <p className="mt-3 leading-relaxed">Quando fizerem um encontro, registrem aqui e, se quiserem, transformem em memória.</p>
            : <ul className="mt-2 divide-y divide-gold-ink/40">{done.map((h) => <Entry key={h.id} entry={h} today={today} />)}</ul>}
        </section>
      </div>

      <section aria-labelledby="ideias" className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="ideias" className="font-title text-2xl text-wine">Nossas ideias</h2>
          <IdeaDialog />
        </div>
        {custom.length === 0
          ? <p className="mt-3 max-w-prose leading-relaxed">As ideias que vocês escreverem entram na roleta junto com as que já vêm no livro.</p>
          : (
            <ul className="mt-2 divide-y divide-gold-ink/40">
              {custom.map((idea) => (
                <li key={idea.id} className="py-4">
                  <p className="font-phrase text-2xl leading-snug break-words text-wine">{idea.title}</p>
                  <p className="text-sm">{[dateCategories[idea.category], dateBudgets[idea.budget], dateSettings[idea.setting], dateDurations[idea.duration]].join(", ")}</p>
                  {idea.description && <p className="mt-2 max-w-prose leading-relaxed break-words whitespace-pre-line">{idea.description}</p>}
                  <div className="-ml-1 mt-2 flex flex-wrap gap-2">
                    <IdeaDialog idea={idea} />
                    <ConfirmDelete action={deleteIdea.bind(null, idea.id)} title="Apagar esta ideia?"
                      description="Ela sai da roleta. Encontros já planejados com ela continuam na lista." confirm="Apagar ideia" />
                  </div>
                </li>
              ))}
            </ul>
          )}
      </section>
    </div>
  );
}

function Entry({ entry, today }: { entry: HistoryEntry; today: string }) {
  const when = entry.status === "done" && entry.doneOn ? `Em ${formatLongDate(entry.doneOn)}`
    : entry.plannedFor ? `Para ${formatLongDate(entry.plannedFor)}${entry.plannedFor < today ? ", já passou" : ""}` : "Sem data";
  return (
    <li className="py-4">
      <p className="font-phrase text-2xl leading-snug break-words text-wine">{entry.title}</p>
      <p className="text-sm">{when}</p>
      {entry.status === "done" && entry.notes && <p className="mt-2 max-w-prose leading-relaxed break-words whitespace-pre-line">{entry.notes}</p>}
      <div className="-ml-1 mt-2 flex flex-wrap gap-2"><HistoryActions entry={entry} today={today} /></div>
    </li>
  );
}
