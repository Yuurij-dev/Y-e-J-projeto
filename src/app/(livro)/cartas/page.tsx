import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Art } from "@/components/book/art";
import { Filters } from "@/components/book/filters";
import { Divider, SealedLetter } from "@/components/ornaments";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";
import { ButtonLink } from "@/components/ui/button-link";
import { requireSpace } from "@/lib/auth/session";
import { listCapsules, type CapsuleSummary } from "@/lib/capsules/queries";
import { daysBetween, formatLongDate, todayIn } from "@/lib/dates";
import { countUnread, listLetters, type LetterSummary } from "@/lib/letters/queries";

export const metadata: Metadata = { title: "Nossas cartas" };

export default function LettersPage(props: PageProps<"/cartas">) {
  return <Suspense fallback={<PageSkeleton />}><LettersContent {...props} /></Suspense>;
}

const tabs = { recebidas: "Recebidas", enviadas: "Enviadas", capsulas: "Cápsulas do tempo" } as const;
type Tab = keyof typeof tabs;

async function LettersContent({ searchParams }: PageProps<"/cartas">) {
  const { couple, me, partner } = await requireSpace();
  const { aba } = await searchParams;
  const tab: Tab = aba === "enviadas" || aba === "capsulas" ? aba : "recebidas";
  const today = todayIn(couple.timezone);
  const [letters, capsules, unread] = await Promise.all([
    tab === "capsulas" ? [] : listLetters(tab === "enviadas" ? "sent" : "received"),
    tab === "capsulas" ? listCapsules() : [],
    countUnread(),
  ]);
  const name = (id: string) => (id === me.user_id ? me.display_name : (partner?.display_name ?? "Quem escreveu"));

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="font-title text-3xl text-wine sm:text-5xl">Nossas cartas</h1>
        <div className="flex flex-wrap gap-3">
          {partner && <ButtonLink href="/cartas/nova" size="lg">Escrever carta</ButtonLink>}
          <ButtonLink href="/cartas/capsulas/nova" size="lg" variant="outline">Nova cápsula</ButtonLink>
        </div>
      </div>
      <Divider className="my-6" />
      <div className="mb-8 border-b border-gold-ink/50 pb-3">
        <Filters label="Cartas e cápsulas" choices={(Object.keys(tabs) as Tab[]).map((key) => ({
          label: key === "recebidas" && unread > 0 ? `Recebidas (${unread} ${unread === 1 ? "nova" : "novas"})` : tabs[key], href: key === "recebidas" ? "/cartas" : `/cartas?aba=${key}`, active: key === tab,
        }))} />
      </div>
      {tab === "capsulas" ? <Capsules capsules={capsules} today={today} tz={couple.timezone} /> : <Letters letters={letters} sent={tab === "enviadas"} name={name} />}
    </div>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="mx-auto grid max-w-lg justify-items-center gap-4 py-8 text-center">
      <SealedLetter className="w-48 [--book-fill:#f5ebdd]" />
      <h2 className="font-title text-2xl text-wine">{title}</h2>
      <p className="leading-relaxed">{text}</p>
    </div>
  );
}

function Letters({ letters, sent, name }: { letters: LetterSummary[]; sent: boolean; name: (id: string) => string }) {
  if (letters.length === 0) {
    return sent
      ? <Empty title="Nenhuma carta enviada" text="Escreva uma carta para quem você ama. Só vocês dois poderão lê-la." />
      : <Empty title="Nenhuma carta por aqui" text="Quando alguém escrever para você, a carta aparece nesta página." />;
  }
  return (
    <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
      {letters.map((l) => (
        <li key={l.id}>
          <Link href={`/cartas/${l.id}`} className="group grid min-h-11 grid-cols-[7.5rem_1fr] items-center gap-4 sm:grid-cols-[8.5rem_1fr]">
            <Art name={!sent && !l.read ? "envelopeFechado" : "envelopeAberto"} className="w-full -rotate-3 drop-shadow-lg transition-transform group-hover:-translate-y-1 group-hover:rotate-0" />
            <span>
            <span className="block font-phrase text-lg italic">{formatLongDate(l.date)}</span>
            <span className="block font-title text-xl break-words text-wine group-hover:underline group-hover:underline-offset-4">{l.title}</span>
            <span className="block text-sm">
              {sent ? `Enviada por você para ${name(l.recipientId)}` : `Recebida de ${name(l.authorId)}`}
              {!sent && !l.read && <strong className="ml-3 rounded-full bg-bordeaux px-2.5 py-0.5 text-xs text-parchment">Nova</strong>}
              {sent && <span className="ml-3">{l.read ? "Já foi lida" : "Entregue, ainda não lida"}</span>}
            </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Capsules({ capsules, today, tz }: { capsules: CapsuleSummary[]; today: string; tz: string }) {
  if (capsules.length === 0) return <Empty title="Nenhuma cápsula ainda" text="Guardem um pedaço de hoje para reabrir no futuro. Ela fica selada até o dia que escolherem." />;
  return (
    <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
      {capsules.map((c) => {
        const on = todayIn(tz, new Date(c.opensAt));
        const left = daysBetween(today, on);
        const status = c.openedAt ? `Aberta em ${formatLongDate(todayIn(tz, new Date(c.openedAt)))}`
          : left <= 0 ? "Pronta para abrir" : `Abre em ${formatLongDate(on)}, ${left === 1 ? "falta 1 dia" : `faltam ${left} dias`}`;
        return (
          <li key={c.id}>
            <Link href={`/cartas/capsulas/${c.id}`} className="group grid min-h-11 grid-cols-[7.5rem_1fr] items-center gap-4 sm:grid-cols-[8.5rem_1fr]">
              <Art name="envelopeLaco" className="w-full rotate-2 drop-shadow-lg transition-transform group-hover:-translate-y-1 group-hover:rotate-0" />
              <span>
                <span className="block font-title text-xl break-words text-wine group-hover:underline group-hover:underline-offset-4">{c.title}</span>
                <span className={`block text-sm ${!c.openedAt && left <= 0 ? "font-bold text-bordeaux" : ""}`}>{status}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
