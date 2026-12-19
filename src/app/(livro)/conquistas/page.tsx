import { ChapterVignette } from "@/components/characters";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Filters, hrefBuilder } from "@/components/book/filters";
import { CelebrationProvider } from "@/components/dreams/dream-progress";
import { ConfirmDelete } from "@/components/form/confirm-delete";
import { GoalActions } from "@/components/goals/goal-actions";
import { GoalDialog } from "@/components/goals/goal-dialog";
import { Divider, SealedLetter } from "@/components/ornaments";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";
import { goalCategories, goalStatuses, isKey, keysOf } from "@/config/labels";
import { requireSpace } from "@/lib/auth/session";
import { daysBetween, formatLongDate, todayIn } from "@/lib/dates";
import { deleteGoal } from "@/lib/goals/actions";
import { listGoals, type Goal } from "@/lib/goals/queries";

export const metadata: Metadata = { title: "Nossas conquistas" };

export default function GoalsPage(props: PageProps<"/conquistas">) {
  return <Suspense fallback={<PageSkeleton />}><GoalsContent {...props} /></Suspense>;
}

async function GoalsContent({ searchParams }: PageProps<"/conquistas">) {
  const { couple } = await requireSpace();
  const params = await searchParams;
  const category = isKey(goalCategories, params.categoria) ? params.categoria : undefined;
  const status = isKey(goalStatuses, params.situacao) ? params.situacao : undefined;
  const goals = await listGoals({ category, status });
  const filtered = !!(category || status);
  const today = todayIn(couple.timezone);
  const href = hrefBuilder("/conquistas", { categoria: category, situacao: status });

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="font-title text-3xl text-wine sm:text-5xl">Nossas conquistas</h1>
        <ChapterVignette scene="conquista" />
        {(goals.length > 0 || filtered) && <GoalDialog />}
      </div>
      <Divider className="my-6" />
      <CelebrationProvider>
        {goals.length === 0 && !filtered ? (
          <div className="mx-auto grid max-w-lg justify-items-center gap-5 py-10 text-center">
            <SealedLetter className="w-56 [--book-fill:#f5ebdd]" />
            <h2 className="font-title text-2xl text-wine">O que vamos conquistar</h2>
            <p className="leading-relaxed">Juntar dinheiro, aprender algo, mudar de casa. Anotem as metas e registrem cada passo até o fim.</p>
            <GoalDialog />
          </div>
        ) : (
          <>
            <div className="mb-10 grid gap-1 border-b border-gold-ink/50 pb-3">
              <Filters label="Filtrar por situação" choices={[
                { label: "Todas", href: href({ situacao: undefined }), active: !status },
                ...keysOf(goalStatuses).map((key) => ({ label: goalStatuses[key], href: href({ situacao: key }), active: key === status })),
              ]} />
              <Filters label="Filtrar por categoria" choices={[
                { label: "Todas as categorias", href: href({ categoria: undefined }), active: !category },
                ...keysOf(goalCategories).map((key) => ({ label: goalCategories[key], href: href({ categoria: key }), active: key === category })),
              ]} />
            </div>
            {goals.length === 0 && <p className="font-phrase text-2xl italic">Nenhuma meta combina com esse filtro.</p>}
            <ul className="divide-y divide-gold-ink/40">
              {goals.map((goal) => <GoalEntry key={goal.id} goal={goal} today={today} />)}
            </ul>
          </>
        )}
      </CelebrationProvider>
    </div>
  );
}

function deadlineNote(goal: Goal, today: string) {
  if (!goal.deadline || goal.status === "completed") return null;
  const left = daysBetween(today, goal.deadline);
  const when = formatLongDate(goal.deadline);
  if (left < 0) return `Prazo era ${when}, já passou`;
  if (left === 0) return `O prazo é hoje, ${when}`;
  return `Prazo ${when}, ${left === 1 ? "falta 1 dia" : `faltam ${left} dias`}`;
}

function GoalEntry({ goal, today }: { goal: Goal; today: string }) {
  const note = deadlineNote(goal, today);
  const late = !!goal.deadline && goal.status !== "completed" && goal.deadline < today;
  return (
    <li className="py-7">
      <h2 className="font-phrase text-3xl leading-tight break-words text-wine">{goal.name}</h2>
      <p className="mt-1 text-sm">
        {goalCategories[goal.category]}{goal.status !== "in_progress" && `, ${goalStatuses[goal.status].toLowerCase()}`}
      </p>
      {goal.description && <p className="mt-3 max-w-prose leading-relaxed break-words whitespace-pre-line">{goal.description}</p>}
      <div className="mt-4 flex max-w-xl items-center gap-4">
        <div role="progressbar" aria-label={`Progresso de ${goal.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={goal.progress}
          className="h-3 flex-1 border border-gold-ink/70 bg-parchment/60 p-px">
          <div className={`h-full ${goal.status === "paused" ? "bg-gold-ink/60" : "bg-bordeaux"}`} style={{ width: `${goal.progress}%` }} />
        </div>
        <span className="w-12 text-right font-title text-lg text-wine">{goal.progress}%</span>
      </div>
      {note && <p className={`mt-2 text-sm ${late ? "font-bold text-bordeaux" : ""}`}>{note}</p>}
      {goal.completedAt && <p className="mt-2 font-phrase text-xl italic">Conquistada em {formatLongDate(goal.completedAt.slice(0, 10))}</p>}
      {goal.updates.length > 0 && (
        <details className="mt-3 max-w-xl">
          <summary className="inline-flex min-h-11 cursor-pointer items-center underline underline-offset-4">Como chegamos até aqui ({goal.updates.length})</summary>
          <ol className="mt-1 grid gap-3 border-l-2 border-gold-ink/50 pl-4">
            {goal.updates.map((u) => (
              <li key={u.id}>
                <p><strong className="font-title text-wine">{u.progress}%</strong>, {formatLongDate(u.at.slice(0, 10))}</p>
                {u.note && <p className="break-words whitespace-pre-line">{u.note}</p>}
              </li>
            ))}
          </ol>
        </details>
      )}
      <div className="mt-4 -ml-1 flex flex-wrap gap-2">
        <GoalActions goal={goal} />
        <GoalDialog goal={goal} />
        <ConfirmDelete action={deleteGoal.bind(null, goal.id)} title="Apagar esta meta?"
          description="Ela e o histórico de progresso somem da lista de vocês dois. Não dá para desfazer." confirm="Apagar meta" />
      </div>
    </li>
  );
}
