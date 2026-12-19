import type { Metadata } from "next";
import { InvitePanel } from "@/components/book/invite-panel";
import { Divider, OpenBook } from "@/components/ornaments";
import { ButtonLink } from "@/components/ui/button-link";
import { book } from "@/config/book";
import { requireSpace } from "@/lib/auth/session";
import { daysBetween, formatLongDate, todayIn } from "@/lib/dates";

export const metadata: Metadata = { title: "Nosso cantinho" };

export default async function CornerPage() {
  const { couple, me, partner } = await requireSpace();
  const since = couple.relationship_started_on;
  const days = since ? daysBetween(since, todayIn(couple.timezone)) : null;

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-title text-3xl leading-tight text-balance text-wine sm:text-5xl">Bem-vindos ao nosso mundinho</h1>
      <p className="mt-4 font-phrase text-2xl italic">
        Era uma vez... {partner ? `${me.display_name} e ${partner.display_name}` : me.display_name}.
      </p>
      <Divider className="my-8" />

      <section aria-label="Dias juntos">
        {days === null ? (
          <div className="grid justify-items-start gap-4">
            <p className="max-w-prose leading-relaxed">Quando a história de vocês começou? Com essa data, o livro passa a contar os dias.</p>
            <ButtonLink href="/ajustes#livro" size="lg">Definir a data</ButtonLink>
          </div>
        ) : (
          <p className="font-phrase text-2xl leading-snug">
            <span className="mr-3 font-title text-6xl text-bordeaux sm:text-7xl">{days.toLocaleString("pt-BR")}</span>{" "}
            {days === 1 ? "dia juntos" : "dias juntos"}, desde {formatLongDate(since!)}
          </p>
        )}
      </section>

      {!partner && (
        <section className="mt-12 border-y border-gold-ink/50 py-8" aria-labelledby="convite">
          <h2 id="convite" className="mb-3 font-title text-xl text-wine sm:text-2xl">Falta a outra metade da história</h2>
          <InvitePanel />
        </section>
      )}

      <section className="frame-ink mt-14 [--frame:36px] sm:[--frame:56px] grid items-center gap-6 text-center sm:grid-cols-[14rem_1fr] sm:text-left">
        <OpenBook className="mx-auto w-full max-w-56 text-bordeaux [--book-fill:#f5ebdd]" />
        <div className="py-2 sm:pr-4">
          <h2 className="font-title text-xl text-wine sm:text-2xl">As primeiras páginas estão em branco</h2>
          <p className="mt-3 leading-relaxed">Logo este será o lugar das memórias, dos sonhos e das cartas de vocês. Os capítulos aparecem no sumário conforme ficam prontos.</p>
          <p className="mt-3 font-phrase text-xl italic">{book.writing}</p>
        </div>
      </section>
    </div>
  );
}
