import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ActionForm } from "@/components/auth/action-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { InvitePanel } from "@/components/book/invite-panel";
import { ButtonLink } from "@/components/ui/button-link";
import { requireSpace } from "@/lib/auth/session";
import { updateCouple, updateProfile } from "@/lib/couple/actions";

export const metadata: Metadata = { title: "Ajustes" };

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="grid scroll-mt-6 gap-5 border-t border-gold-ink/50 py-9 md:grid-cols-[13rem_1fr]">
      <h2 id={`${id}-titulo`} className="font-title text-xl text-wine">{title}</h2>
      <div className="max-w-md">{children}</div>
    </section>
  );
}

export default async function SettingsPage() {
  const { couple, me, partner } = await requireSpace();
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-9 font-title text-3xl text-wine sm:text-4xl">Ajustes do livro</h1>
      <Section id="livro" title="O livro">
        <ActionForm schema="coupleSchema" action={updateCouple} success="toast" submit="Salvar livro" pending="Salvando…"
          fields={[
            { name: "name", label: "Nome do livro", defaultValue: couple.name },
            { name: "relationshipStartedOn", label: "Início do relacionamento", type: "date", defaultValue: couple.relationship_started_on ?? "" },
          ]} />
      </Section>
      <Section id="perfil" title="Seu perfil">
        <ActionForm schema="profileSchema" action={updateProfile} success="toast" submit="Salvar perfil" pending="Salvando…"
          fields={[
            { name: "displayName", label: "Seu nome", autoComplete: "given-name", defaultValue: me.display_name },
            { name: "birthday", label: "Seu aniversário", type: "date", autoComplete: "bday", defaultValue: me.birthday ?? "" },
          ]} />
      </Section>
      <Section id="autores" title="Autores">
        {partner ? <p className="leading-relaxed">{me.display_name} e {partner.display_name}. O livro está completo e não aceita mais ninguém.</p> : <InvitePanel />}
      </Section>
      <Section id="acesso" title="Acesso">
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/nova-senha" variant="outline">Trocar senha</ButtonLink>
          <SignOutButton />
        </div>
      </Section>
    </div>
  );
}
