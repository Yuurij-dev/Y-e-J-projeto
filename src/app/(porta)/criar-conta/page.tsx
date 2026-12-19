import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/auth/action-form";
import { Spread } from "@/components/book/spread";
import { MapCompass } from "@/components/ornaments";
import { signUp } from "@/lib/auth/actions";
import { safeNext, withNext } from "@/lib/auth/safe-next";

export const metadata: Metadata = { title: "Criar conta" };

export default async function SignUpPage({ searchParams }: PageProps<"/criar-conta">) {
  const next = safeNext((await searchParams).next);
  return (
    <Spread illustration={<MapCompass />} title="Criar sua conta"
      intro={<p>Cada um tem a própria conta. O livro é compartilhado depois, por convite.</p>}>
      <ActionForm schema="signUpSchema" action={signUp.bind(null, next)} submit="Criar conta" pending="Criando…"
        fields={[
          { name: "email", label: "E-mail", type: "email", autoComplete: "email" },
          { name: "password", label: "Senha", type: "password", autoComplete: "new-password", hint: "Pelo menos 8 caracteres." },
        ]} />
      <p className="mt-8">
        Já tem conta?{" "}
        <Link className="text-bordeaux underline underline-offset-4" href={withNext("/entrar", next)}>Entrar</Link>
      </p>
    </Spread>
  );
}
