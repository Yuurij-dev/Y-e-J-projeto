"use server";

import { revalidatePath } from "next/cache";
import { databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { requireSpace } from "@/lib/auth/session";
import { isMediaPath, isUuid } from "@/lib/media/paths";
import { removeMedia } from "@/lib/media/sign";
import { createClient } from "@/lib/supabase/server";
import { achieveSchema, dreamSchema, parseMoney } from "./schemas";

const GONE: ActionResult<never> = { ok: false, message: "Este sonho não existe mais." };

export async function saveDream(id: string | null, input: unknown): Promise<ActionResult<string>> {
  const parsed = dreamSchema.safeParse(input);
  if (!parsed.success || (id !== null && !isUuid(id))) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const v = parsed.data;
  const row = {
    title: v.title, description: v.description || null, category: v.category,
    priority: v.priority ? Number(v.priority) : null, estimated_cost: v.estimatedCost ? parseMoney(v.estimatedCost) : null,
  };
  const { data, error } = id
    ? await supabase.from("dreams").update(row).eq("id", id).select("id").maybeSingle()
    : await supabase.from("dreams").insert(row).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return GONE;
  revalidatePath("/", "layout");
  return { ok: true, data: data.id };
}

/** Troca (ou retira, com `null`) a imagem de referência e apaga a anterior. */
export async function setDreamImage(id: string, path: string | null): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  const { couple } = await requireSpace();
  if (path !== null && (typeof path !== "string" || !isMediaPath(path, couple.id, "dreams", id))) return INVALID;
  const supabase = await createClient();
  const before = await supabase.from("dreams").select("image_path").eq("id", id).maybeSingle();
  if (!before.data) return GONE;
  const { error } = await supabase.from("dreams").update({ image_path: path }).eq("id", id);
  if (error) return { ok: false, message: databaseMessage(error) };
  if (before.data.image_path && before.data.image_path !== path) await removeMedia([before.data.image_path]);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function moveDream(id: string, status: "wish" | "planning"): Promise<ActionResult> {
  if (!isUuid(id) || !["wish", "planning"].includes(status)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  // O relato é mantido: reabrir um sonho por engano não pode apagar o texto.
  const { data, error } = await supabase.from("dreams").update({ status, achieved_on: null }).eq("id", id).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return GONE;
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function achieveDream(id: string, input: unknown): Promise<ActionResult> {
  const parsed = achieveSchema.safeParse(input);
  if (!parsed.success || !isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { data, error } = await supabase.from("dreams")
    .update({ status: "done", achieved_on: parsed.data.achievedOn, experience_report: parsed.data.report || null })
    .eq("id", id).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return GONE;
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Cria em Nossa história a memória de um sonho realizado e a liga a ele. Pode ser chamada de novo sem duplicar. */
export async function createMemoryFromDream(id: string): Promise<ActionResult<string>> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { data: dream, error } = await supabase.from("dreams")
    .select("title, achieved_on, experience_report, memory_id").eq("id", id).eq("status", "done").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!dream?.achieved_on) return GONE;
  if (dream.memory_id) return { ok: true, data: dream.memory_id };
  const { data: memory, error: insertError } = await supabase.from("memories")
    .insert({ title: dream.title, description: dream.experience_report, memory_date: dream.achieved_on, category: "achievements" })
    .select("id").single();
  if (insertError) return { ok: false, message: databaseMessage(insertError) };
  const { error: linkError } = await supabase.from("dreams").update({ memory_id: memory.id }).eq("id", id);
  if (linkError) return { ok: false, message: databaseMessage(linkError) };
  revalidatePath("/", "layout");
  return { ok: true, data: memory.id };
}

export async function deleteDream(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { data, error } = await supabase.from("dreams").delete().eq("id", id).select("image_path").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (data?.image_path) await removeMedia([data.image_path]);
  revalidatePath("/", "layout");
  return { ok: true, message: "Sonho apagado." };
}
