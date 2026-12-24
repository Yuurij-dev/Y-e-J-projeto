import "server-only";
import { listMemories } from "@/lib/memories/queries";
import { createClient } from "@/lib/supabase/server";

export type Totals = { memories: number; photos: number; videos: number; letters: number; capsules: number; places: number; visited: number };
export type SpecialDate = { id: string; title: string; date: string; yearly: boolean };

async function count(table: "letters" | "time_capsules" | "places") {
  const supabase = await createClient();
  const { count: total, error } = await supabase.from(table).select("id", { count: "exact", head: true });
  if (error) throw new Error(`Falha ao contar: ${error.message}`);
  return total ?? 0;
}

async function countVisited() {
  const supabase = await createClient();
  const { count: total, error } = await supabase.from("places").select("id", { count: "exact", head: true }).eq("status", "visited");
  if (error) throw new Error(`Falha ao contar: ${error.message}`);
  return total ?? 0;
}

/** Tudo vem dos registros reais; nada é estimado. */
export async function loadRetrospective() {
  const supabase = await createClient();
  const [light, letters, capsules, places, visited, dates] = await Promise.all([
    supabase.from("memories").select("id, memory_date, location_name, memory_media(media_type)").limit(5000),
    count("letters"), count("time_capsules"), count("places"), countVisited(),
    supabase.from("special_dates").select("id, title, event_date, repeats_yearly").order("event_date").limit(500),
  ]);
  if (light.error) throw new Error(`Falha ao ler as memórias: ${light.error.message}`);
  if (dates.error) throw new Error(`Falha ao ler as datas: ${dates.error.message}`);

  const perYear = new Map<number, { memories: number; photos: number; videos: number; months: number[]; places: Set<string> }>();
  const totals: Totals = { memories: light.data.length, photos: 0, videos: 0, letters, capsules, places, visited };
  for (const row of light.data) {
    const year = Number(row.memory_date.slice(0, 4));
    const entry = perYear.get(year) ?? { memories: 0, photos: 0, videos: 0, months: Array<number>(12).fill(0), places: new Set<string>() };
    entry.memories += 1;
    entry.months[Number(row.memory_date.slice(5, 7)) - 1] += 1;
    if (row.location_name) entry.places.add(row.location_name);
    for (const media of row.memory_media) {
      if (media.media_type === "video") { entry.videos += 1; totals.videos += 1; } else { entry.photos += 1; totals.photos += 1; }
    }
    perYear.set(year, entry);
  }
  const years = [...perYear.keys()].sort((a, b) => b - a);
  const specialDates: SpecialDate[] = dates.data.map((d) => ({ id: d.id, title: d.title, date: d.event_date, yearly: d.repeats_yearly }));
  return { totals, years, perYear, specialDates };
}

export async function loadYear(year: number) {
  const { memories } = await listMemories({ year, limit: 300, newestFirst: false }, 1);
  return memories;
}
