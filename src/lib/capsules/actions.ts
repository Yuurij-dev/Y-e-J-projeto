"use server";

import { revalidatePath } from "next/cache";
import { databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { requireSpace } from "@/lib/auth/session";
import { isMediaPath, isUuid } from "@/lib/media/paths";
import { removeMedia } from "@/lib/media/sign";
import { hasSecretKey, removeSealedMedia } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { capsuleSchema, MAX_CAPSULE_PHOTOS } from "./schemas";

/** A data é validada de novo no banco, que usa o relógio dele e o fuso do casal. */
export async function createCapsule(input: unknown): Promise<ActionResult<string>> {
  const parsed = capsuleSchema.safeParse(input);
  if (!parsed.success) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const v = parsed.data;
  const { data, error } = await supabase.rpc("create_time_capsule", {
    p_title: v.title, p_content: v.content, p_expectations: v.expectations, p_personal_message: v.personalMessage, p_open_on: v.openOn,
  });
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, data };
}

export async function attachCapsulePhotos(id: string, paths: unknown): Promise<ActionResult> {
  if (!isUuid(id) || !Array.isArray(paths) || paths.length === 0 || paths.length > MAX_CAPSULE_PHOTOS) return INVALID;
  const { couple } = await requireSpace();
  if (!paths.every((p) => typeof p === "string" && isMediaPath(p, couple.id, "capsules", id))) return INVALID;
  const supabase = await createClient();
  const { error } = await supabase.rpc("attach_capsule_media", { p_capsule_id: id, p_paths: paths });
  if (error) {
    await removeMedia(paths);
    return { ok: false, message: databaseMessage(error) };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Só marca como aberta, o que o banco faz ao entregar o conteúdo depois da data. */
export async function openCapsule(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { error } = await supabase.rpc("open_time_capsule", { p_capsule_id: id });
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteCapsule(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  if (!hasSecretKey()) return { ok: false, message: "O servidor ainda não tem a chave para apagar arquivos. Veja o README." };
  // O banco só desfaz a cápsula de quem a selou, e só antes da data, e devolve as fotos.
  const { data, error } = await supabase.rpc("delete_time_capsule", { p_capsule_id: id });
  if (error) return { ok: false, message: databaseMessage(error) };
  // Selada, a foto fica invisível até para quem a enviou: só o servidor consegue apagá-la.
  await removeSealedMedia(data ?? []);
  revalidatePath("/", "layout");
  return { ok: true, message: "Cápsula desfeita." };
}
