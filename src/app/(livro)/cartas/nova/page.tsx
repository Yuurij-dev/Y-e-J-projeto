import type { Metadata } from "next";
import { Suspense } from "react";
import { LetterForm } from "@/components/letters/letter-form";
import { Divider } from "@/components/ornaments";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";
import { requireSpace } from "@/lib/auth/session";
import { todayIn } from "@/lib/dates";
import Link from "next/link";

export const metadata: Metadata = { title: "Escrever carta" };

export default function NewLetterPage() {
  return <Suspense fallback={<PageSkeleton />}><NewLetterContent /></Suspense>;
}

async function NewLetterContent() {
  const { couple, partner } = await requireSpace();
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-title text-3xl text-wine sm:text-4xl">Escrever carta</h1>
      <Divider className="my-6" />
      {partner
        ? <LetterForm coupleId={couple.id} recipient={partner.display_name} today={todayIn(couple.timezone)} />
        : <p className="leading-relaxed">A outra pessoa ainda não entrou no livro. <Link href="/cartas" className="underline underline-offset-4">Voltar às cartas</Link></p>}
    </div>
  );
}
