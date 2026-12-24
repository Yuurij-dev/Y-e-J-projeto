import "server-only";
import { isKey, memoryCategories, type MemoryCategory } from "@/config/labels";
import { isUuid } from "@/lib/media/paths";
import { signMedia } from "@/lib/media/sign";
import { createClient } from "@/lib/supabase/server";

export type Media = {
  id: string; type: "image" | "video"; full: string; thumb: string; width: number | null; height: number | null;
};
export type Memory = {
  id: string; title: string; description: string | null; date: string; category: MemoryCategory;
  location: string | null; placeId: string | null; favorite: boolean; authorId: string | null; media: Media[];
};
export type MemoryFilter = {
  category?: MemoryCategory; favorites?: boolean; newestFirst?: boolean; limit: number; year?: number; month?: number;
};

const COLUMNS =
  "id, title, description, memory_date, category, location_name, place_id, is_favorite, created_by, memory_media(id, storage_path, media_type, width, height, position)" as const;

type Row = {
  id: string; title: string; description: string | null; memory_date: string; category: string;
  location_name: string | null; place_id: string | null; is_favorite: boolean; created_by: string | null;
  memory_media: { id: string; storage_path: string; media_type: string; width: number | null; height: number | null; position: number }[];
};

/** `preview` assina só as primeiras mídias, o bastante para as listas. */
async function present(rows: Row[], preview?: number): Promise<Memory[]> {
  const chosen = rows.map((row) => [...row.memory_media].sort((a, b) => a.position - b.position).slice(0, preview));
  const signed = await signMedia(chosen.flat().map((m) => m.storage_path));
  return rows.map((row, i) => ({
    id: row.id, title: row.title, description: row.description, date: row.memory_date,
    category: isKey(memoryCategories, row.category) ? row.category : "other",
    location: row.location_name, placeId: row.place_id, favorite: row.is_favorite, authorId: row.created_by,
    media: chosen[i].flatMap((m) => {
      const url = signed.get(m.storage_path);
      return url ? [{ id: m.id, type: m.media_type === "video" ? "video" as const : "image" as const, ...url, width: m.width, height: m.height }] : [];
    }),
  }));
}

export async function listMemories({ category, favorites, newestFirst, limit, year, month }: MemoryFilter, preview?: number) {
  const supabase = await createClient();
  let query = supabase.from("memories").select(COLUMNS, { count: "exact" });
  if (category) query = query.eq("category", category);
  if (favorites) query = query.eq("is_favorite", true);
  if (year && month) {
    const next = month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, "0")}-01`;
    query = query.gte("memory_date", `${year}-${String(month).padStart(2, "0")}-01`).lt("memory_date", next);
  } else if (year) {
    query = query.gte("memory_date", `${year}-01-01`).lt("memory_date", `${year + 1}-01-01`);
  }
  const { data, count, error } = await query
    .order("memory_date", { ascending: !newestFirst }).order("created_at", { ascending: !newestFirst }).limit(limit);
  if (error) throw new Error(`Falha ao ler as memórias: ${error.message}`);
  return { memories: await present(data, preview), total: count ?? data.length };
}

export async function latestMemories(limit: number) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("memories").select(COLUMNS).order("created_at", { ascending: false }).limit(limit);
  if (error) throw new Error(`Falha ao ler as memórias: ${error.message}`);
  return present(data, 1);
}

export async function getMemory(id: string): Promise<Memory | null> {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("memories").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Falha ao ler a memória: ${error.message}`);
  return data ? (await present([data]))[0] : null;
}

/** "Hoje no nosso passado": memórias do mesmo dia e mês, de anos anteriores. */
export async function memoriesOnThisDay(today: string) {
  const monthDay = Number(today.slice(5, 7)) * 100 + Number(today.slice(8, 10));
  const supabase = await createClient();
  const { data, error } = await supabase.from("memories").select(COLUMNS)
    .eq("month_day", monthDay).lt("memory_date", today).order("memory_date", { ascending: false }).limit(12);
  if (error) throw new Error(`Falha ao ler as memórias: ${error.message}`);
  return present(data, 1);
}

/** Anos que têm memórias, do mais recente ao mais antigo. */
export async function memoryYears(): Promise<number[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("memories").select("memory_date").order("memory_date", { ascending: false }).limit(5000);
  if (error) throw new Error(`Falha ao ler as memórias: ${error.message}`);
  return [...new Set(data.map((row) => Number(row.memory_date.slice(0, 4))))];
}

/** Sorteia uma memória cadastrada, evitando repetir a última mostrada quando há outra. */
export async function randomMemory(exceptId?: string): Promise<Memory | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("memories").select("id").limit(5000);
  if (error) throw new Error(`Falha ao ler as memórias: ${error.message}`);
  const ids = data.map((row) => row.id).filter((id) => id !== exceptId);
  const pool = ids.length ? ids : data.map((row) => row.id);
  if (!pool.length) return null;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const { data: row, error: failure } = await supabase.from("memories").select(COLUMNS).eq("id", chosen).maybeSingle();
  if (failure) throw new Error(`Falha ao ler a memória: ${failure.message}`);
  return row ? (await present([row], 1))[0] : null;
}
