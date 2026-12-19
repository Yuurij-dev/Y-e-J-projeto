import "server-only";
import { isUuid } from "@/lib/media/paths";
import { signMedia } from "@/lib/media/sign";
import { createClient } from "@/lib/supabase/server";

export type CapsuleSummary = {
  id: string; title: string; opensAt: string; openedAt: string | null; createdBy: string | null; createdAt: string;
};
export type OpenCapsule = CapsuleSummary & {
  content: string | null; expectations: string | null; personalMessage: string | null;
  photos: { path: string; full: string; thumb: string }[];
};

// Só os metadados: o banco nem entrega o conteúdo por aqui.
const SUMMARY = "id, title, opens_at, opened_at, created_by, created_at";
type Row = { id: string; title: string; opens_at: string; opened_at: string | null; created_by: string | null; created_at: string };
const summary = (r: Row): CapsuleSummary => ({ id: r.id, title: r.title, opensAt: r.opens_at, openedAt: r.opened_at, createdBy: r.created_by, createdAt: r.created_at });

export async function listCapsules(): Promise<CapsuleSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("time_capsules").select(SUMMARY).order("opens_at").limit(500);
  if (error) throw new Error(`Falha ao ler as cápsulas: ${error.message}`);
  return data.map(summary);
}

/** Cápsulas cuja data já chegou e que ninguém abriu. */
export async function countReadyCapsules(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase.from("time_capsules").select("id", { count: "exact", head: true })
    .is("opened_at", null).lte("opens_at", new Date().toISOString());
  if (error) throw new Error(`Falha ao ler as cápsulas: ${error.message}`);
  return count ?? 0;
}

/** Os metadados de uma cápsula, selada ou não. */
export async function getCapsule(id: string): Promise<CapsuleSummary | null> {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("time_capsules").select(SUMMARY).eq("id", id).maybeSingle();
  if (error) throw new Error(`Falha ao ler a cápsula: ${error.message}`);
  return data ? summary(data) : null;
}

/** O conteúdo, que o banco só entrega depois da data (a função recusa antes). */
export async function readCapsule(id: string): Promise<OpenCapsule | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("open_time_capsule", { p_capsule_id: id });
  if (error) {
    if (error.code === "P0001" || error.code === "P0002") return null;
    throw new Error(`Falha ao abrir a cápsula: ${error.message}`);
  }
  const row = data[0];
  if (!row) return null;
  const signed = await signMedia(row.media_paths);
  return {
    id: row.id, title: row.title, opensAt: row.opens_at, openedAt: row.opened_at, createdBy: row.created_by, createdAt: row.created_at,
    content: row.content, expectations: row.expectations, personalMessage: row.personal_message,
    photos: row.media_paths.flatMap((path) => { const s = signed.get(path); return s ? [{ path, ...s }] : []; }),
  };
}
