"use server";

import { revalidatePath } from "next/cache";
import { databaseMessage, INVALID, type ActionResult } from "@/lib/action-result";
import { coupleSchema, profileSchema } from "@/lib/auth/schemas";
import { requireSpace } from "@/lib/auth/session";
import { env } from "@/lib/env";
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

/** Gera um convite novo e cancela o anterior. O link só pode ser visto agora. */
export async function createInvite(): Promise<ActionResult<string>> {
  await requireSpace();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_couple_invite");
  if (error) return { ok: false, message: databaseMessage(error) };
  return { ok: true, data: `${env.siteUrl}/convite/${data}` };
}

export async function revokeInvite(): Promise<ActionResult> {
  await requireSpace();
  const supabase = await createClient();
  const { error } = await supabase.rpc("revoke_couple_invites");
  if (error) return { ok: false, message: databaseMessage(error) };
  return { ok: true, message: "Convite cancelado." };
}
