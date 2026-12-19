import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/auth/action-form";
import { Spread } from "@/components/book/spread";
import { Clock } from "@/components/ornaments";
import { recoverPassword } from "@/lib/auth/actions";

export const metadata: Metadata = { title: "Recuperar senha" };

export default function RecoverPage() {
  return (
    <Spread illustration={<Clock />} title="Recuperar senha"
      intro={<p>Enviaremos um link para você criar outra senha.</p>}>
      <ActionForm schema="recoverSchema" action={recoverPassword} submit="Enviar link" pending="Enviando…"
        fields={[{ name: "email", label: "E-mail", type: "email", autoComplete: "email" }]} />
      <p className="mt-8"><Link className="text-bordeaux underline underline-offset-4" href="/entrar">Voltar para entrar</Link></p>
    </Spread>
  );
}
