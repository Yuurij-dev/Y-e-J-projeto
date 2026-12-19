import { ChapterVignette } from "@/components/characters";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { EventDialog } from "@/components/calendar/event-dialog";
import { ConfirmDelete } from "@/components/form/confirm-delete";
import { Clock, Divider } from "@/components/ornaments";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";
import { eventCategories } from "@/config/labels";
import { requireSpace } from "@/lib/auth/session";
import { deleteEvent } from "@/lib/calendar/actions";
import { addDays, isMonth, monthGrid, occurrencesBetween, shiftMonth, type Occurrence, type Source } from "@/lib/calendar/occurrences";
import { listEvents, listPlannedDates, type CustomEvent } from "@/lib/calendar/queries";
import { daysBetween, formatDayMonth, todayIn } from "@/lib/dates";

export const metadata: Metadata = { title: "Nosso calendário" };

export default function CalendarPage(props: PageProps<"/calendario">) {
  return <Suspense fallback={<PageSkeleton />}><CalendarContent {...props} /></Suspense>;
}

const monthName = (month: string) =>
  new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));
const weekdays = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

function countdown(days: number) {
  if (days === 0) return "é hoje";
  return days === 1 ? "falta 1 dia" : `faltam ${days} dias`;
}

async function CalendarContent({ searchParams }: PageProps<"/calendario">) {
  const { couple, me, partner } = await requireSpace();
  const params = await searchParams;
  const today = todayIn(couple.timezone);
  const month = isMonth(params.mes) ? params.mes : today.slice(0, 7);
  const [events, planned] = await Promise.all([listEvents(), listPlannedDates()]);
  const byId = new Map(events.map((e) => [e.id, e]));

  // Datas que vêm do que vocês já contaram ao livro: nada é inventado.
  const sources: Source[] = [
    ...events.map((e): Source => ({ key: e.id, id: e.id, title: e.title, date: e.date, endDate: e.endDate, category: e.category, yearly: e.yearly, note: e.description })),
    ...planned,
    ...(couple.relationship_started_on ? [{ key: "namoro", title: "Aniversário de namoro", date: couple.relationship_started_on, category: "relationship_anniversary", yearly: true } satisfies Source] : []),
    ...[me, partner].flatMap((p) => p?.birthday ? [{ key: `aniv-${p.user_id}`, title: `Aniversário de ${p.display_name}`, date: p.birthday, category: "birthday", yearly: true } satisfies Source] : []),
  ];

  const { days, first, last } = monthGrid(month);
  const inMonth = occurrencesBetween(sources, first, last);
  const upcoming = occurrencesBetween(sources, today, addDays(today, 365)).filter((o) => (o.endDate ?? o.date) >= today).slice(0, 6);
  const reminders = occurrencesBetween(sources, today, addDays(today, 30)).filter((o) => {
    const e = o.id ? byId.get(o.id) : undefined;
    return e?.remind != null && daysBetween(today, o.date) <= e.remind && daysBetween(today, o.date) >= 0;
  });
  const on = (day: string) => inMonth.filter((o) => o.date <= day && day <= (o.endDate ?? o.date));

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="font-title text-3xl text-wine sm:text-5xl">Nosso calendário</h1>
        <ChapterVignette scene="calendario" />
        <EventDialog defaultDate={today} />
      </div>
      <Divider className="my-6" />

      {reminders.length > 0 && (
        <aside aria-label="Lembretes" className="mb-10 border-l-2 border-bordeaux pl-4">
          <h2 className="font-title text-xl text-bordeaux">Para lembrar</h2>
          <ul className="mt-1">
            {reminders.map((o) => <li key={o.key} className="leading-relaxed"><strong className="text-wine">{o.title}</strong>, {countdown(daysBetween(today, o.date))} ({formatDayMonth(o.date)})</li>)}
          </ul>
        </aside>
      )}

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section aria-labelledby="mes" className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <Link href={`/calendario?mes=${shiftMonth(month, -1)}`} scroll={false} className="inline-flex min-h-11 items-center underline underline-offset-4" aria-label="Mês anterior">Anterior</Link>
            <h2 id="mes" className="text-center font-phrase text-3xl capitalize">{monthName(month)}</h2>
            <Link href={`/calendario?mes=${shiftMonth(month, 1)}`} scroll={false} className="inline-flex min-h-11 items-center underline underline-offset-4" aria-label="Próximo mês">Próximo</Link>
          </div>
          <div className="mt-3 grid grid-cols-7 border-t border-l border-gold-ink/50" role="grid" aria-labelledby="mes">
            {weekdays.map((w) => <div key={w} role="columnheader" className="border-r border-b border-gold-ink/50 py-1 text-center text-sm font-bold">{w}</div>)}
            {days.map((day, i) => {
              const items = day ? on(day) : [];
              const isToday = day === today;
              return (
                <div key={day ?? `v${i}`} role="gridcell" className={`min-h-14 border-r border-b border-gold-ink/50 p-1 sm:min-h-20 ${day ? "" : "bg-parchment/40"} ${isToday ? "bg-gold/25" : ""}`}>
                  {day && (
                    <>
                      <span className={`text-sm ${isToday ? "font-bold text-bordeaux" : ""}`}>
                        {Number(day.slice(8))}{isToday && <span className="sr-only"> (hoje)</span>}
                      </span>
                      {items.slice(0, 2).map((o) => (
                        <span key={o.key} className="mt-0.5 block truncate border-l-2 border-bordeaux pl-1 text-[0.7rem] leading-tight sm:text-xs" title={o.title}>{o.title}</span>
                      ))}
                      {items.length > 2 && <span className="block text-[0.7rem]">+{items.length - 2}</span>}
                    </>
                  )}
                </div>
              );
            })}
          </div>
          <h3 className="mt-8 font-title text-xl text-bordeaux">Neste mês</h3>
          {inMonth.length === 0
            ? <p className="mt-2 font-phrase text-2xl italic">Nenhuma data neste mês.</p>
            : <ul className="mt-1 divide-y divide-gold-ink/40">{inMonth.map((o) => <Entry key={o.key} o={o} event={o.id ? byId.get(o.id) : undefined} />)}</ul>}
        </section>

        <section aria-labelledby="proximas" className="min-w-0">
          <h2 id="proximas" className="flex items-center gap-3 font-title text-2xl text-wine"><Clock className="w-8 [--book-fill:#f5ebdd]" />Próximas datas</h2>
          {upcoming.length === 0 ? (
            <p className="mt-3 leading-relaxed">Nada à vista. Cadastrem as datas que importam para vocês, ou informem o dia do namoro e os aniversários em <Link href="/ajustes" className="underline underline-offset-4">Ajustes</Link>.</p>
          ) : (
            <ul className="mt-2 divide-y divide-gold-ink/40">
              {upcoming.map((o) => (
                <li key={o.key} className="py-3">
                  <p className="font-phrase text-xl leading-snug break-words text-wine">{o.title}</p>
                  <p className="text-sm">{formatDayMonth(o.date)}, {countdown(Math.max(0, daysBetween(today, o.date)))}{o.note && `. ${o.note}`}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Entry({ o, event }: { o: Occurrence; event?: CustomEvent }) {
  return (
    <li className="py-3">
      <p className="font-phrase text-xl leading-snug break-words text-wine">{o.title}</p>
      <p className="text-sm">
        {formatDayMonth(o.date)}{o.endDate && ` a ${formatDayMonth(o.endDate)}`}, {eventCategories[o.category].toLowerCase()}{o.note && `. ${o.note}`}
      </p>
      {event && (
        <div className="-ml-1 flex flex-wrap gap-2">
          <EventDialog event={event} />
          <ConfirmDelete action={deleteEvent.bind(null, event.id)} title="Apagar esta data?"
            description="Se ela se repete todo ano, todas as repetições somem. Não dá para desfazer." confirm="Apagar data" />
        </div>
      )}
    </li>
  );
}
