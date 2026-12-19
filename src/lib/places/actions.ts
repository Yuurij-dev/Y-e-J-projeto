"use server";

import { revalidatePath } from "next/cache";
import { databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { requireSpace } from "@/lib/auth/session";
import { isMediaPath, isUuid } from "@/lib/media/paths";
import { removeMedia } from "@/lib/media/sign";
import { createClient } from "@/lib/supabase/server";
import { MAX_PLACE_PHOTOS, placeSchema } from "./schemas";

const GONE: ActionResult<never> = { ok: false, message: "Este lugar não existe mais." };

export async function savePlace(id: string | null, input: unknown): Promise<ActionResult<string>> {
  const parsed = placeSchema.safeParse(input);
  if (!parsed.success || (id !== null && !isUuid(id))) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const v = parsed.data;
  const row = {
    name: v.name, address: v.address || null, latitude: v.latitude, longitude: v.longitude, category: v.category,
    status: v.status, visited_on: v.status === "visited" ? v.visitedOn || null : null, description: v.description || null,
  };
  const { data, error } = id
    ? await supabase.from("places").update(row).eq("id", id).select("id").maybeSingle()
    : await supabase.from("places").insert(row).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return GONE;
  revalidatePath("/", "layout");
  return { ok: true, data: data.id };
}

export async function setPlaceFavorite(id: string, favorite: boolean): Promise<ActionResult> {
  if (!isUuid(id) || typeof favorite !== "boolean") return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { data, error } = await supabase.from("places").update({ is_favorite: favorite }).eq("id", id).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return GONE;
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Liga ao lugar as fotos que o navegador acabou de enviar. */
export async function addPlacePhotos(id: string, paths: unknown): Promise<ActionResult> {
  if (!isUuid(id) || !Array.isArray(paths) || paths.length === 0 || paths.length > MAX_PLACE_PHOTOS) return INVALID;
  const { couple } = await requireSpace();
  if (!paths.every((p) => typeof p === "string" && isMediaPath(p, couple.id, "places", id) && !p.includes(".p."))) return INVALID;
  const supabase = await createClient();
  const { data } = await supabase.from("places").select("photo_paths").eq("id", id).maybeSingle();
  if (!data) return GONE;
  if (data.photo_paths.length + paths.length > MAX_PLACE_PHOTOS) {
    await removeMedia(paths);
    return { ok: false, message: `Cada lugar guarda até ${MAX_PLACE_PHOTOS} fotos.` };
  }
  const { error } = await supabase.from("places").update({ photo_paths: [...data.photo_paths, ...paths] }).eq("id", id);
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removePlacePhoto(id: string, path: string): Promise<ActionResult> {
  if (!isUuid(id) || typeof path !== "string") return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { data } = await supabase.from("places").select("photo_paths").eq("id", id).maybeSingle();
  if (!data) return GONE;
  if (!data.photo_paths.includes(path)) return { ok: true };
  const { error } = await supabase.from("places").update({ photo_paths: data.photo_paths.filter((p) => p !== path) }).eq("id", id);
  if (error) return { ok: false, message: databaseMessage(error) };
  await removeMedia([path]);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deletePlace(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { data, error } = await supabase.from("places").delete().eq("id", id).select("photo_paths").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (data?.photo_paths.length) await removeMedia(data.photo_paths);
  revalidatePath("/", "layout");
  return { ok: true, message: "Lugar apagado." };
}
