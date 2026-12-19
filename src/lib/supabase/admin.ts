import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import { BUCKET, withThumbs } from "@/lib/media/paths";

export const hasSecretKey = () => env.secretKey !== null;

/** Apaga arquivos de uma cápsula selada. É o único uso da chave secreta, e os caminhos
 *  só chegam aqui depois de o banco autorizar a exclusão para quem a selou. */
export async function removeSealedMedia(paths: string[]) {
  if (!paths.length || !env.secretKey) return;
  const admin = createClient(env.supabaseUrl, env.secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await admin.storage.from(BUCKET).remove(withThumbs(paths));
  if (error) console.error("[mídia] arquivos órfãos de cápsula:", error.message);
}
