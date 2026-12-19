import "server-only";
import { goalCategories, goalStatuses, isKey, type GoalCategory, type GoalStatus } from "@/config/labels";
import { createClient } from "@/lib/supabase/server";

export type GoalUpdate = { id: string; progress: number; note: string | null; at: string };
export type Goal = {
  id: string; name: string; description: string | null; category: GoalCategory; status: GoalStatus;
  progress: number; deadline: string | null; completedAt: string | null; updates: GoalUpdate[];
};

export async function listGoals({ category, status }: { category?: GoalCategory; status?: GoalStatus } = {}) {
  const supabase = await createClient();
  let query = supabase.from("goals")
    .select("id, name, description, category, status, progress, deadline, completed_at, goal_updates(id, progress, note, created_at)");
  if (category) query = query.eq("category", category);
  if (status) query = query.eq("status", status);
  const { data, error } = await query.order("deadline", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error(`Falha ao ler as metas: ${error.message}`);
  return data.map((g): Goal => ({
    id: g.id, name: g.name, description: g.description,
    category: isKey(goalCategories, g.category) ? g.category : "other",
    status: isKey(goalStatuses, g.status) ? g.status : "in_progress",
    progress: g.progress, deadline: g.deadline, completedAt: g.completed_at,
    updates: g.goal_updates.map((u) => ({ id: u.id, progress: u.progress, note: u.note, at: u.created_at }))
      .sort((a, b) => b.at.localeCompare(a.at)),
  }));
}
