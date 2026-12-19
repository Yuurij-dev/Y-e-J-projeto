import type { Metadata } from "next";
import { ActionForm } from "@/components/auth/action-form";
import { Spread } from "@/components/book/spread";
import { SealedLetter } from "@/components/ornaments";
import { ButtonLink } from "@/components/ui/button-link";
import { acceptInvite } from "@/lib/auth/actions";
import { withNext } from "@/lib/auth/safe-next";
import { getSpace, getUserId } from "@/lib/auth/session";

// O token está no endereço: não pode vazar para outros sites.
export const metadata: Metadata = { title: "Convite", referrer: "no-referrer" };

export default async function InvitePage({ params }: PageProps<"/convite/[token]">) {
  const { token } = await params;
  const here = `/convite/${token}`;
  const shared = { illustration: <SealedLetter />, title: "Um convite para você" };

  if (!(await getUserId())) {
    return (
      <Spread {...shared} intro={<p>Alguém quer escrever um livro com você. Crie sua conta para aceitar; depois você volta para esta página.</p>}>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={withNext("/criar-conta", here)} size="lg">Criar conta</ButtonLink>
          <ButtonLink href={withNext("/entrar", here)} size="lg" variant="outline">Já tenho conta</ButtonLink>
        </div>
      </Spread>
    );
  }
  if (await getSpace()) {
    return (
      <Spread {...shared} title="Você já está no livro" intro={<p>Este convite é para a outra pessoa. Envie o link a ela.</p>}>
        <div><ButtonLink href="/cantinho" size="lg">Ir para nosso cantinho</ButtonLink></div>
      </Spread>
    );
  }
  return (
    <Spread {...shared} intro={<p>Falta só o seu nome para o livro ter dois autores.</p>}>
      <ActionForm schema="nameSchema" action={acceptInvite.bind(null, token)} submit="Aceitar convite" pending="Aceitando…"
        fields={[{ name: "displayName", label: "Como você quer ser chamado(a)?", autoComplete: "given-name" }]} />
    </Spread>
  );
}
