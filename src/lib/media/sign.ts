import "server-only";
import { createClient } from "@/lib/supabase/server";
import { BUCKET, thumbPath, withThumbs } from "./paths";

const ONE_HOUR = 60 * 60;
export type SignedMedia = { full: string; thumb: string };

/** URLs temporárias para um conjunto de arquivos, em uma única chamada. */
export async function signMedia(paths: string[]): Promise<Map<string, SignedMedia>> {
  const result = new Map<string, SignedMedia>();
  if (!paths.length) return result;
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(withThumbs(paths), ONE_HOUR);
  if (error) {
    console.error("[mídia]", error.message);
    return result;
  }
  const urls = new Map(data.flatMap((d) => (d.path && d.signedUrl && !d.error ? [[d.path, d.signedUrl] as const] : [])));
  for (const path of paths) {
    const full = urls.get(path);
    if (full) result.set(path, { full, thumb: urls.get(thumbPath(path)) ?? full });
  }
  return result;
}

/** Apaga arquivos já desligados do banco. Uma falha aqui deixa só um arquivo
 *  órfão e privado; não deve desfazer o que a pessoa pediu. */
export async function removeMedia(paths: string[]) {
  if (!paths.length) return;
  const supabase = await createClient();
  const { error } = await supabase.storage.from(BUCKET).remove(withThumbs(paths));
  if (error) console.error("[mídia] arquivos órfãos:", error.message);
}
