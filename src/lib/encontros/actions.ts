"use server";

import { revalidatePath } from "next/cache";
import { databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { requireSpace } from "@/lib/auth/session";
import { isUuid } from "@/lib/media/paths";
import { createClient } from "@/lib/supabase/server";
import { finishSchema, ideaSchema, planSchema } from "./schemas";

const GONE = "Este encontro não existe mais.";

export async function saveIdea(id: string | null, input: unknown): Promise<ActionResult> {
  const parsed = ideaSchema.safeParse(input);
  if (!parsed.success || (id !== null && !isUuid(id))) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const v = parsed.data;
  const row = { title: v.title, description: v.description || null, category: v.category, budget: v.budget, setting: v.setting, duration: v.duration };
  const { data, error } = id
    ? await supabase.from("date_ideas").update(row).eq("id", id).select("id").maybeSingle()
    : await supabase.from("date_ideas").insert(row).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return { ok: false, message: "Esta ideia não existe mais." };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteIdea(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { error } = await supabase.from("date_ideas").delete().eq("id", id);
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Ideia apagada." };
}

/** Guarda um encontro sorteado (ou escolhido) como planejado. */
export async function planDate(pick: { title: string; ideaId: string | null }, input: unknown): Promise<ActionResult> {
  const parsed = planSchema.safeParse(input);
  const title = typeof pick?.title === "string" ? pick.title.trim() : "";
  if (!parsed.success || !title || title.length > 160 || (pick.ideaId !== null && !isUuid(pick.ideaId))) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { error } = await supabase.from("date_history").insert({
    title, date_idea_id: pick.ideaId, status: "planned", planned_for: parsed.data.plannedFor || null,
  });
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Encontro planejado." };
}

export async function finishDate(id: string, input: unknown): Promise<ActionResult> {
  const parsed = finishSchema.safeParse(input);
  if (!parsed.success || !isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { data, error } = await supabase.from("date_history")
    .update({ status: "done", done_on: parsed.data.doneOn, notes: parsed.data.notes || null })
    .eq("id", id).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return { ok: false, message: GONE };
  revalidatePath("/", "layout");
  return { ok: true, message: "Encontro registrado." };
}

export async function deleteDate(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { error } = await supabase.from("date_history").delete().eq("id", id);
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Encontro removido." };
}

/** Cria a memória do encontro vivido e a liga ao registro. Devolve o id para completar com fotos. */
export async function createMemoryFromDate(id: string): Promise<ActionResult<string>> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { data: entry, error } = await supabase.from("date_history")
    .select("title, done_on, notes, memory_id").eq("id", id).eq("status", "done").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!entry?.done_on) return { ok: false, message: GONE };
  if (entry.memory_id) return { ok: true, data: entry.memory_id };
  const { data: memory, error: insertError } = await supabase.from("memories")
    .insert({ title: entry.title, description: entry.notes, memory_date: entry.done_on, category: "dates" }).select("id").single();
  if (insertError) return { ok: false, message: databaseMessage(insertError) };
  const { error: linkError } = await supabase.from("date_history").update({ memory_id: memory.id }).eq("id", id);
  if (linkError) return { ok: false, message: databaseMessage(linkError) };
  revalidatePath("/", "layout");
  return { ok: true, data: memory.id };
}
