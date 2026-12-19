import "server-only";
import { dreamCategories, dreamStatuses, isKey, type DreamCategory, type DreamStatus } from "@/config/labels";
import { signMedia } from "@/lib/media/sign";
import { createClient } from "@/lib/supabase/server";

export type Dream = {
  id: string; title: string; description: string | null; category: DreamCategory; status: DreamStatus;
  priority: 1 | 2 | 3 | null; cost: number | null; achievedOn: string | null; report: string | null; image: string | null;
  memoryId: string | null;
};

export async function listDreams({ category, open, limit = 500 }: { category?: DreamCategory; open?: boolean; limit?: number } = {}) {
  const supabase = await createClient();
  let query = supabase.from("dreams")
    .select("id, title, description, category, status, priority, estimated_cost, achieved_on, experience_report, image_path, memory_id");
  if (category) query = query.eq("category", category);
  if (open) query = query.neq("status", "done");
  const { data, error } = await query.order("priority", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false }).limit(limit);
  if (error) throw new Error(`Falha ao ler os sonhos: ${error.message}`);
  const signed = await signMedia(data.flatMap((d) => d.image_path ?? []));
  return data.map((d): Dream => ({
    id: d.id, title: d.title, description: d.description,
    category: isKey(dreamCategories, d.category) ? d.category : "other",
    status: isKey(dreamStatuses, d.status) ? d.status : "wish",
    priority: d.priority as Dream["priority"], cost: d.estimated_cost, achievedOn: d.achieved_on,
    report: d.experience_report, memoryId: d.memory_id, image: d.image_path ? signed.get(d.image_path)?.thumb ?? null : null,
  }));
}
