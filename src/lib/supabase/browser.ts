import { createBrowserClient } from "@supabase/ssr";
import { env } from "@/lib/env";
import type { Database } from "./database.types";

/** Só para enviar arquivos: o corpo de uma Server Action é pequeno demais para vídeos. */
export const createUploadClient = () => createBrowserClient<Database>(env.supabaseUrl, env.supabaseKey);
