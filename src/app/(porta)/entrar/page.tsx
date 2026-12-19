import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/auth/action-form";
import { Spread } from "@/components/book/spread";
import { OpenBook } from "@/components/ornaments";
import { signIn } from "@/lib/auth/actions";
import { safeNext, withNext } from "@/lib/auth/safe-next";

export const metadata: Metadata = { title: "Entrar" };

export default async function SignInPage({ searchParams }: PageProps<"/entrar">) {
  const params = await searchParams;
  const next = safeNext(params.next);
  return (
    <Spread illustration={<OpenBook />} title="Entrar no livro" intro={<p>Estas páginas são só de vocês dois.</p>}>
      {params.aviso === "link" && (
        <p role="alert" className="mb-5 border-l-2 border-bordeaux pl-4 text-sm leading-relaxed">
          O link expirou, já foi usado ou foi aberto em outro navegador. Se você estava confirmando
          o e-mail, tente entrar; se queria trocar a senha, peça um novo link.
        </p>
      )}
      <ActionForm schema="signInSchema" action={signIn.bind(null, next)} submit="Entrar" pending="Entrando…"
        fields={[
          { name: "email", label: "E-mail", type: "email", autoComplete: "email" },
          { name: "password", label: "Senha", type: "password", autoComplete: "current-password" },
        ]}>
        <Link className="underline underline-offset-4" href="/recuperar-senha">Esqueci minha senha</Link>
      </ActionForm>
      <p className="mt-8">
        Primeira vez aqui?{" "}
        <Link className="text-bordeaux underline underline-offset-4" href={withNext("/criar-conta", next)}>Criar conta</Link>
      </p>
    </Spread>
  );
}
