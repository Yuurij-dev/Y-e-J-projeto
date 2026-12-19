"use server";

import { revalidatePath } from "next/cache";
import { databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { requireSpace } from "@/lib/auth/session";
import { isMediaPath, isUuid } from "@/lib/media/paths";
import { removeMedia } from "@/lib/media/sign";
import { createClient } from "@/lib/supabase/server";
import { letterSchema, MAX_LETTER_PHOTOS } from "./schemas";

const GONE = "Esta carta não existe mais.";

/** A carta sempre vai para a outra pessoa do livro: o destinatário nunca vem do navegador. */
export async function saveLetter(id: string | null, input: unknown): Promise<ActionResult<string>> {
  const parsed = letterSchema.safeParse(input);
  if (!parsed.success || (id !== null && !isUuid(id))) return INVALID;
  const { partner } = await requireSpace();
  if (!partner) return { ok: false, message: "A outra pessoa ainda não entrou no livro." };
  const supabase = await createClient();
  const v = parsed.data;
  const row = { title: v.title, content: v.content, letter_date: v.letterDate };
  if (id === null) {
    const { data, error } = await supabase.from("letters").insert({ ...row, recipient_id: partner.user_id, visibility: "private" }).select("id").single();
    if (error) return { ok: false, message: databaseMessage(error) };
    revalidatePath("/", "layout");
    return { ok: true, data: data.id };
  }
  // Depois de lida, a carta fica como foi entregue.
  const { data, error } = await supabase.from("letters").update(row).eq("id", id).is("read_at", null).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!data) return { ok: false, message: "Esta carta já foi lida ou não existe mais, então não pode ser editada." };
  revalidatePath("/", "layout");
  return { ok: true, data: data.id };
}

export async function attachLetterPhotos(id: string, paths: unknown, removed: unknown = []): Promise<ActionResult> {
  if (!isUuid(id) || !Array.isArray(paths) || !Array.isArray(removed) || paths.length > MAX_LETTER_PHOTOS) return INVALID;
  const { couple } = await requireSpace();
  if (!paths.every((p) => typeof p === "string" && isMediaPath(p, couple.id, "letters", id)) || !removed.every((p) => typeof p === "string")) return INVALID;
  const supabase = await createClient();
  const { data } = await supabase.from("letters").select("media_paths, read_at").eq("id", id).maybeSingle();
  if (!data) return { ok: false, message: GONE };
  const fresh = paths.filter((p) => !data.media_paths.includes(p));
  if (data.read_at) {
    await removeMedia(fresh);
    return { ok: false, message: "Esta carta já foi lida e não pode mais ser editada." };
  }
  const kept = data.media_paths.filter((p) => !removed.includes(p));
  if (kept.length + paths.length > MAX_LETTER_PHOTOS) {
    await removeMedia(fresh);
    return { ok: false, message: `Cada carta guarda até ${MAX_LETTER_PHOTOS} fotos.` };
  }
  const { data: updated, error } = await supabase.from("letters").update({ media_paths: [...kept, ...paths] }).eq("id", id).is("read_at", null).select("id").maybeSingle();
  if (error) return { ok: false, message: databaseMessage(error) };
  if (!updated) {
    await removeMedia(fresh);
    return { ok: false, message: GONE };
  }
  await removeMedia(data.media_paths.filter((p) => removed.includes(p)));
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function markLetterRead(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_letter_read", { p_letter_id: id });
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteLetter(id: string): Promise<ActionResult> {
  if (!isUuid(id)) return INVALID;
  await requireSpace();
  const supabase = await createClient();
  // Os arquivos saem primeiro: a permissão deles depende de a carta ainda existir.
  const { data: letter } = await supabase.from("letters").select("media_paths").eq("id", id).maybeSingle();
  if (!letter) return { ok: false, message: GONE };
  await removeMedia(letter.media_paths);
  const { error } = await supabase.from("letters").delete().eq("id", id);
  if (error) return { ok: false, message: databaseMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Carta apagada." };
}
