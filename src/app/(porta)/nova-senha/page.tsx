import type { Metadata } from "next";
import { ActionForm } from "@/components/form/action-form";
import { Spread } from "@/components/book/spread";
import { Clock } from "@/components/ornaments";
import { setNewPassword } from "@/lib/auth/actions";

export const metadata: Metadata = { title: "Nova senha" };

export default function NewPasswordPage() {
  return (
    <Spread illustration={<Clock />} title="Criar nova senha"
      intro={<p>Ao salvar, a sua conta sai de todos os outros aparelhos.</p>}>
      <ActionForm schema="newPasswordSchema" action={setNewPassword} submit="Salvar senha" pending="Salvando…"
        fields={[
          { name: "password", label: "Nova senha", type: "password", autoComplete: "new-password", hint: "Pelo menos 8 caracteres." },
          { name: "confirmation", label: "Repita a nova senha", type: "password", autoComplete: "new-password" },
        ]} />
    </Spread>
  );
}
