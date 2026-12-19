"use server";

import { revalidatePath } from "next/cache";
import { databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { requireSpace } from "@/lib/auth/session";
import { isUuid } from "@/lib/media/paths";
import { createClient } from "@/lib/supabase/server";
import { goalSchema, goalUpdateSchema } from "./schemas";

const GONE_MESSAGE = "Esta meta não existe mais.";
const GONE: ActionResult<never> = { ok: false, message: GONE_MESSAGE };

export async function saveGoal(id: string | null, input: unknown): Promise<ActionResult> {
  const parsed = goalSchema.safeParse(input);
  if (!parsed.success || (id !== null && !isUuid(id))) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const v = parsed.data;
  const row = { name: v.name, description: v.description || null, category: v.category, deadline: v.deadline || null };
  const { data, error } = id
    ? await supabase.from("goals").update(row).eq("id", id).select("id").maybeSingle()
    : await supabase.from("goals").insert(row).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return GONE;
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Registra o novo progresso no histórico. O banco atualiza a meta e a conclui aos 100%. */
export async function addGoalUpdate(goalId: string, input: unknown): Promise<ActionResult<{ completed: boolean }>> {
  const parsed = goalUpdateSchema.safeParse(input);
  if (!parsed.success || !isUuid(goalId)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const progress = Number(parsed.data.progress);
  const { error } = await supabase.from("goal_updates").insert({ goal_id: goalId, progress, note: parsed.data.note || null });
  if (error) return { ok: false, message: error.code === "23503" ? GONE_MESSAGE : databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, data: { completed: progress === 100 } };
}

export async function setGoalPaused(id: string, paused: boolean): Promise<ActionResult> {
  if (!isUuid(id) || typeof paused !== "boolean") return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { data, error } = await supabase.from("goals")
    .update({ status: paused ? "paused" : "in_progress" }).eq("id", id).neq("status", "completed").select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return GONE;
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteGoal(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { error } = await supabase.from("goals").delete().eq("id", id);
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Meta apagada." };
}
