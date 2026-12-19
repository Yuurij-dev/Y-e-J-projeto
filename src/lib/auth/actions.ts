"use server";

import { redirect } from "next/navigation";
import { authMessage, databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { env } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "./safe-next";
import { nameSchema, newPasswordSchema, recoverSchema, signInSchema, signUpSchema } from "./schemas";

const callbackUrl = (next: string) => `${env.siteUrl}/auth/callback?next=${encodeURIComponent(next)}`;

export async function signIn(next: string, input: unknown): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, message: authMessage(error) };
  redirect(safeNext(next));
}

export async function signUp(next: string, input: unknown): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: { emailRedirectTo: callbackUrl(safeNext(next)) },
  });
  // A mesma resposta para e-mail novo ou já cadastrado: não revela quem tem conta.
  if (error && error.code !== "user_already_exists") return { ok: false, message: authMessage(error) };
  if (data.session) redirect(safeNext(next));
  return {
    ok: true,
    message: `Enviamos um link de confirmação para ${parsed.data.email}. Abra-o neste mesmo navegador. Se você já tem conta, é só entrar.`,
  };
}

export async function recoverPassword(input: unknown): Promise<ActionResult> {
  const parsed = recoverSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: callbackUrl("/nova-senha"),
  });
  if (error) return { ok: false, message: authMessage(error) };
  return {
    ok: true,
    message: `Se houver uma conta com ${parsed.data.email}, o link para criar outra senha chega em instantes. Abra-o neste mesmo navegador.`,
  };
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

export async function createCouple(input: unknown): Promise<ActionResult> {
  const parsed = nameSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_couple", { p_display_name: parsed.data.displayName });
  if (error) return { ok: false, message: databaseMessage(error) };
  redirect("/cantinho");
}

export async function acceptInvite(token: string, input: unknown): Promise<ActionResult> {
  const parsed = nameSchema.safeParse(input);
  if (!parsed.success || typeof token !== "string") return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.rpc("accept_couple_invite", {
    p_token: token,
    p_display_name: parsed.data.displayName,
  });
  if (error) return { ok: false, message: databaseMessage(error) };
  redirect("/cantinho");
}
