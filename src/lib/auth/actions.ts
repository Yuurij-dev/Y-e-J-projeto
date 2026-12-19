"use server";

import { redirect } from "next/navigation";
import { isPerson, people, type Person } from "@/config/people";
import { authMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { env } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { emailOf } from "./accounts";
import { safeNext } from "./safe-next";
import { newPasswordSchema, signInSchema } from "./schemas";

const callbackUrl = (next: string) => `${env.siteUrl}/auth/callback?next=${encodeURIComponent(next)}`;

export async function signIn(person: Person, next: string, input: unknown): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success || !isPerson(person)) return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: emailOf(person), password: parsed.data.password });
  if (error) return { ok: false, message: authMessage(error) };
  redirect(safeNext(next));
}

export async function recoverPassword(person: Person): Promise<ActionResult> {
  if (!isPerson(person)) return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(emailOf(person), { redirectTo: callbackUrl("/nova-senha") });
  if (error) return { ok: false, message: authMessage(error) };
  return { ok: true, message: `O link foi para o e-mail de ${people[person].name}. Abra-o neste mesmo navegador.` };
}

export async function setNewPassword(input: unknown): Promise<ActionResult> {
  const parsed = newPasswordSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, message: authMessage(error) };
  // Quem tinha a senha antiga perde o acesso.
  await supabase.auth.signOut({ scope: "others" });
  redirect("/cantinho");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
