import "server-only";
import { dateBudgets, dateCategories, dateDurations, dateSettings, isKey } from "@/config/labels";
import { createClient } from "@/lib/supabase/server";
import type { DateIdea } from "./types";

/** As ideias iniciais do livro e as que vocês escreveram. */
export async function listIdeas(): Promise<DateIdea[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("date_ideas")
    .select("id, title, description, category, budget, setting, duration, is_custom").eq("is_archived", false)
    .order("created_at", { ascending: false }).limit(300);
  if (error) throw new Error(`Falha ao ler as ideias: ${error.message}`);
  return data.map((i) => ({
    id: i.id, title: i.title, description: i.description, custom: i.is_custom,
    category: isKey(dateCategories, i.category) ? i.category : "surprise",
    budget: isKey(dateBudgets, i.budget) ? i.budget : "low",
    setting: isKey(dateSettings, i.setting) ? i.setting : "out",
    duration: isKey(dateDurations, i.duration) ? i.duration : "medium",
  }));
}

export type HistoryEntry = {
  id: string; title: string; status: "planned" | "done"; plannedFor: string | null; doneOn: string | null;
  notes: string | null; memoryId: string | null;
};

export async function listHistory(): Promise<HistoryEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("date_history")
    .select("id, title, status, planned_for, done_on, notes, memory_id").in("status", ["planned", "done"])
    .order("planned_for", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error(`Falha ao ler os encontros: ${error.message}`);
  return data.map((h) => ({
    id: h.id, title: h.title, status: h.status === "done" ? "done" : "planned", plannedFor: h.planned_for,
    doneOn: h.done_on, notes: h.notes, memoryId: h.memory_id,
  }));
}
