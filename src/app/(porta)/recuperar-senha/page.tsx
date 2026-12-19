import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Spread } from "@/components/book/spread";
import { ActionForm } from "@/components/form/action-form";
import { Clock } from "@/components/ornaments";
import { isPerson, people } from "@/config/people";
import { recoverPassword } from "@/lib/auth/actions";
import { SpreadSkeleton } from "@/components/skeletons/spread-skeleton";

export const metadata: Metadata = { title: "Recuperar senha" };

export default function RecoverPage(props: PageProps<"/recuperar-senha">) {
  return <Suspense fallback={<SpreadSkeleton />}><RecoverContent {...props} /></Suspense>;
}

async function RecoverContent({ searchParams }: PageProps<"/recuperar-senha">) {
  const { quem } = await searchParams;
  if (!isPerson(quem)) redirect("/entrar");
  return (
    <Spread illustration={<Clock />} title="Recuperar senha"
      intro={<p>Enviaremos um link ao e-mail de {people[quem].name} para criar outra senha.</p>}>
      <ActionForm schema="recoverSchema" action={recoverPassword.bind(null, quem)} submit="Enviar link" pending="Enviando…" fields={[]} />
      <p className="mt-6"><Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`/entrar?quem=${quem}`}>Voltar para entrar</Link></p>
    </Spread>
  );
}
