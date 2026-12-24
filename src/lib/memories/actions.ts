"use server";

import { revalidatePath } from "next/cache";
import { databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { requireSpace } from "@/lib/auth/session";
import { isMediaPath, isUuid } from "@/lib/media/paths";
import { removeMedia } from "@/lib/media/sign";
import { createClient } from "@/lib/supabase/server";
import { randomMemory } from "./queries";
import { memorySchema, uploadedMediaSchema } from "./schemas";

const GONE: ActionResult<never> = { ok: false, message: "Esta memória não existe mais." };

export async function saveMemory(id: string | null, input: unknown, removedMedia: string[]): Promise<ActionResult<string>> {
  const parsed = memorySchema.safeParse(input);
  if (!parsed.success || (id !== null && !isUuid(id)) || !Array.isArray(removedMedia) || !removedMedia.every(isUuid)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const v = parsed.data;
  const row = {
    title: v.title, memory_date: v.memoryDate, category: v.category,
    location_name: v.locationName || null, place_id: v.placeId || null, description: v.description || null,
  };
  const { data, error } = id
    ? await supabase.from("memories").update(row).eq("id", id).select("id").maybeSingle()
    : await supabase.from("memories").insert(row).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return GONE;

  if (id && removedMedia.length) {
    const removed = await supabase.from("memory_media").delete().eq("memory_id", id).in("id", removedMedia).select("storage_path");
    if (removed.error) return { ok: false, message: databaseMessage(removed.error) };
    await removeMedia(removed.data.map((m) => m.storage_path));
  }
  revalidatePath("/", "layout");
  return { ok: true, data: data.id };
}

/** Liga à memória os arquivos que o navegador acabou de enviar. */
export async function attachMedia(memoryId: string, input: unknown): Promise<ActionResult> {
  const parsed = uploadedMediaSchema.safeParse(input);
  if (!parsed.success || !isUuid(memoryId)) return INVALID;
  const { couple } = await requireSpace();
  if (!parsed.data.every((m) => isMediaPath(m.path, couple.id, "memories", memoryId))) return INVALID;
  const supabase = await createClient();
  const last = await supabase.from("memory_media").select("position").eq("memory_id", memoryId)
    .order("position", { ascending: false }).limit(1).maybeSingle();
  const start = (last.data?.position ?? -1) + 1;
  const { error } = await supabase.from("memory_media").insert(parsed.data.map((m, i) => ({
    memory_id: memoryId, storage_path: m.path, media_type: m.mediaType, mime_type: m.mimeType,
    size_bytes: m.size, width: m.width, height: m.height, position: start + i,
  })));
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function setFavorite(id: string, favorite: boolean): Promise<ActionResult> {
  if (!isUuid(id) || typeof favorite !== "boolean") return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { data, error } = await supabase.from("memories").update({ is_favorite: favorite }).eq("id", id).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return GONE;
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteMemory(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const media = await supabase.from("memory_media").select("storage_path").eq("memory_id", id);
  if (media.error) return { ok: false, message: databaseMessage(media.error) };
  const { error } = await supabase.from("memories").delete().eq("id", id);
  if (error) return { ok: false, message: databaseMessage(error) };
  await removeMedia(media.data.map((m) => m.storage_path));
  revalidatePath("/", "layout");
  return { ok: true, message: "Memória apagada." };
}

export type Remembered = {
  id: string; title: string; date: string; description: string | null; location: string | null;
  photo: { url: string; type: "image" | "video" } | null;
};

/** "Relembrar": sorteia uma memória de verdade, de qualquer data, sem repetir a anterior. */
export async function remember(exceptId?: string): Promise<ActionResult<Remembered | null>> {
  if (exceptId !== undefined && !isUuid(exceptId)) return INVALID;
  await requireSpace();
  const memory = await randomMemory(exceptId);
  if (!memory) return { ok: true, data: null };
  const first = memory.media[0];
  return {
    ok: true,
    data: {
      id: memory.id, title: memory.title, date: memory.date, location: memory.location,
      description: memory.description && memory.description.length > 320 ? `${memory.description.slice(0, 320).trimEnd()}…` : memory.description,
      photo: first ? { url: first.thumb, type: first.type } : null,
    },
  };
}
