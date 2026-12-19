"use server";

import { revalidatePath } from "next/cache";
import { databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { coupleSchema, profileSchema } from "@/lib/auth/schemas";
import { requireSpace } from "@/lib/auth/session";
import { isMediaPath } from "@/lib/media/paths";
import { removeMedia } from "@/lib/media/sign";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const { me } = await requireSpace();
  const supabase = await createClient();
  const { error } = await supabase
    .from("couple_members")
    .update({ display_name: parsed.data.displayName, birthday: parsed.data.birthday || null })
    .eq("user_id", me.user_id);
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Perfil salvo." };
}

export async function updateCouple(input: unknown): Promise<ActionResult> {
  const parsed = coupleSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  const { couple } = await requireSpace();
  const supabase = await createClient();
  const { error } = await supabase
    .from("couples")
    .update({ name: parsed.data.name, relationship_started_on: parsed.data.relationshipStartedOn || null })
    .eq("id", couple.id);
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Livro salvo." };
}

/** Troca a fotografia principal do cantinho e apaga a anterior. */
export async function setFeaturedPhoto(path: string | null): Promise<ActionResult> {
  const { couple } = await requireSpace();
  if (path !== null && (typeof path !== "string" || !isMediaPath(path, couple.id, "couple", couple.id))) return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.from("couples").update({ featured_photo_path: path }).eq("id", couple.id);
  if (error) return { ok: false, message: databaseMessage(error) };
  if (couple.featured_photo_path && couple.featured_photo_path !== path) await removeMedia([couple.featured_photo_path]);
  revalidatePath("/cantinho");
  return { ok: true, message: path ? "Fotografia salva." : "Fotografia retirada." };
}
