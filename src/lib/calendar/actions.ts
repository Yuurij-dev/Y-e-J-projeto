"use server";

import { revalidatePath } from "next/cache";
import { databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { requireSpace } from "@/lib/auth/session";
import { isUuid } from "@/lib/media/paths";
import { createClient } from "@/lib/supabase/server";
import { eventSchema } from "./schemas";

export async function saveEvent(id: string | null, input: unknown): Promise<ActionResult> {
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success || (id !== null && !isUuid(id))) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const v = parsed.data;
  const row = {
    title: v.title, description: v.description || null, event_date: v.eventDate, end_date: v.endDate || null,
    category: v.category, repeats_yearly: v.repeatsYearly,
    remind_days_before: v.remindDaysBefore === "" ? null : Number(v.remindDaysBefore),
  };
  const { data, error } = id
    ? await supabase.from("special_dates").update(row).eq("id", id).select("id").maybeSingle()
    : await supabase.from("special_dates").insert(row).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return { ok: false, message: "Esta data não existe mais." };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteEvent(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { error } = await supabase.from("special_dates").delete().eq("id", id);
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Data apagada." };
}
