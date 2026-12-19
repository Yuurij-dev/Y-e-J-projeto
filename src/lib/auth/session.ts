import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Usuário logado ou null. Um único acesso por requisição. */
export const getUserId = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.sub ?? null;
});

/** O espaço do casal visto por quem está logado, ou null se não faz parte dele. */
export const getSpace = cache(async () => {
  const userId = await getUserId();
  if (!userId) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("couples")
    .select("id, name, relationship_started_on, featured_photo_path, timezone, members:couple_members(user_id, display_name, birthday)")
    .maybeSingle();
  if (error) throw new Error(`Falha ao abrir o livro: ${error.message}`);
  const me = data?.members.find((m) => m.user_id === userId);
  if (!data || !me) return null;
  return {
    couple: data,
    me,
    partner: data.members.find((m) => m.user_id !== userId) ?? null,
  };
});

/** Use em toda página privada: layouts não rodam de novo a cada navegação. */
export async function requireSpace() {
  const space = await getSpace();
  if (space) return space;
  redirect((await getUserId()) ? "/auth/sair" : "/entrar");
}
