import { redirect } from "next/navigation";
import { getSpace } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

/** Encerra a sessão de uma conta que não faz parte do livro. Para quem faz
 *  parte, não faz nada: um link externo não pode desconectar vocês. */
export async function GET() {
  if (await getSpace()) redirect("/cantinho");
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/entrar");
}
