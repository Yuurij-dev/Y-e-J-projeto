import "server-only";
import { requireSpace } from "@/lib/auth/session";
import { isUuid } from "@/lib/media/paths";
import { signMedia } from "@/lib/media/sign";
import { createClient } from "@/lib/supabase/server";

export type LetterSummary = {
  id: string; title: string; date: string; authorId: string; recipientId: string; read: boolean;
};
export type Letter = LetterSummary & {
  content: string; photos: { path: string; full: string; thumb: string }[];
};

type Box = "received" | "sent";

/** O banco só entrega cartas em que a pessoa é autora ou destinatária. */
export async function listLetters(box: Box): Promise<LetterSummary[]> {
  const { me } = await requireSpace();
  const supabase = await createClient();
  const { data, error } = await supabase.from("letters")
    .select("id, title, letter_date, author_id, recipient_id, read_at")
    .eq(box === "received" ? "recipient_id" : "author_id", me.user_id)
    .order("letter_date", { ascending: false }).order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error(`Falha ao ler as cartas: ${error.message}`);
  return data.map((l) => ({ id: l.id, title: l.title, date: l.letter_date, authorId: l.author_id, recipientId: l.recipient_id, read: !!l.read_at }));
}

export async function countUnread(): Promise<number> {
  const { me } = await requireSpace();
  const supabase = await createClient();
  const { count, error } = await supabase.from("letters").select("id", { count: "exact", head: true })
    .eq("recipient_id", me.user_id).is("read_at", null);
  if (error) throw new Error(`Falha ao ler as cartas: ${error.message}`);
  return count ?? 0;
}

export async function getLetter(id: string): Promise<Letter | null> {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("letters")
    .select("id, title, content, letter_date, author_id, recipient_id, read_at, media_paths").eq("id", id).maybeSingle();
  if (error) throw new Error(`Falha ao ler a carta: ${error.message}`);
  if (!data) return null;
  const signed = await signMedia(data.media_paths);
  return {
    id: data.id, title: data.title, content: data.content, date: data.letter_date, authorId: data.author_id,
    recipientId: data.recipient_id, read: !!data.read_at,
    photos: data.media_paths.flatMap((path) => { const s = signed.get(path); return s ? [{ path, ...s }] : []; }),
  };
}
