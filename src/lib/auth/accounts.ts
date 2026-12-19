import "server-only";
import type { Person } from "@/config/people";

/** O Supabase identifica contas por e-mail; na tela, vocês só escolhem o nome. */
export function emailOf(person: Person): string {
  const email = person === "yuri" ? process.env.YURI_EMAIL : process.env.JULIA_EMAIL;
  if (!email) throw new Error(`Variável de ambiente ausente: ${person === "yuri" ? "YURI_EMAIL" : "JULIA_EMAIL"}. Veja .env.example.`);
  return email;
}
