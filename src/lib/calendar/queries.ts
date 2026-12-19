import "server-only";
import { eventCategories, isKey, type EventCategory } from "@/config/labels";
import { createClient } from "@/lib/supabase/server";
import type { Source } from "./occurrences";

export type CustomEvent = {
  id: string; title: string; description: string | null; date: string; endDate: string | null;
  category: EventCategory; yearly: boolean; remind: number | null;
};

export async function listEvents(): Promise<CustomEvent[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("special_dates")
    .select("id, title, description, event_date, end_date, category, repeats_yearly, remind_days_before")
    .order("event_date").limit(1000);
  if (error) throw new Error(`Falha ao ler o calendário: ${error.message}`);
  return data.map((e) => ({
    id: e.id, title: e.title, description: e.description, date: e.event_date, endDate: e.end_date,
    category: isKey(eventCategories, e.category) ? e.category : "event", yearly: e.repeats_yearly, remind: e.remind_days_before,
  }));
}

/** Encontros marcados na roleta também aparecem no calendário. */
export async function listPlannedDates(): Promise<Source[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("date_history").select("id, title, planned_for")
    .eq("status", "planned").not("planned_for", "is", null).limit(200);
  if (error) throw new Error(`Falha ao ler os encontros: ${error.message}`);
  return data.map((d) => ({ key: `encontro-${d.id}`, title: d.title, date: d.planned_for!, category: "event", yearly: false, note: "Encontro planejado" }));
}
