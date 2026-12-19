"use server";

import { revalidatePath } from "next/cache";
import { databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { requireSpace } from "@/lib/auth/session";
import { isUuid } from "@/lib/media/paths";
import { createClient } from "@/lib/supabase/server";
import { quoteSchema } from "./schemas";

export async function saveQuote(id: string | null, input: unknown): Promise<ActionResult> {
  const parsed = quoteSchema.safeParse(input);
  if (!parsed.success || (id !== null && !isUuid(id))) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("couple_quotes").update({ content: parsed.data.content }).eq("id", id)
    : await supabase.from("couple_quotes").insert({ content: parsed.data.content });
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/cantinho");
  return { ok: true, message: "Frase salva." };
}

export async function featureQuote(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  const { couple } = await requireSpace();
  const supabase = await createClient();
  // O banco admite um único destaque: libera o lugar antes de ocupá-lo.
  const cleared = await supabase.from("couple_quotes").update({ is_featured: false }).eq("couple_id", couple.id).eq("is_featured", true);
  const { error } = cleared.error ? cleared : await supabase.from("couple_quotes").update({ is_featured: true }).eq("id", id);
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/cantinho");
  return { ok: true, message: "Frase em destaque." };
}

export async function deleteQuote(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { error } = await supabase.from("couple_quotes").delete().eq("id", id);
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/cantinho");
  return { ok: true, message: "Frase apagada." };
}
