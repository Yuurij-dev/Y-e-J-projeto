import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/auth/action-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Spread } from "@/components/book/spread";
import { OpenBook } from "@/components/ornaments";
import { book } from "@/config/book";
import { createCouple } from "@/lib/auth/actions";
import { getSpace, getUserId } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Começar o livro" };

export default async function StartPage() {
  if (!(await getUserId())) redirect("/entrar");
  if (await getSpace()) redirect("/cantinho");
  return (
    <Spread illustration={<OpenBook />} phrase={book.motto} title="Começar nosso livro"
      intro={<p>Comece o livro e depois convide seu par. Se você recebeu um convite, abra o link dele em vez de continuar aqui.</p>}>
      <ActionForm schema="nameSchema" action={createCouple} submit="Começar o livro" pending="Começando…"
        fields={[{ name: "displayName", label: "Como você quer ser chamado(a)?", autoComplete: "given-name" }]} />
      <div className="mt-8"><SignOutButton /></div>
    </Spread>
  );
}
