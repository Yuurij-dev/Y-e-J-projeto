import { z } from "zod";
import { dreamCategories, keysOf } from "@/config/labels";
import { todayIn } from "@/lib/dates";

/** Aceita "1.500,50", "1500,5" e "1500.50". Devolve null se não for um valor. */
export function parseMoney(text: string): number | null {
  const clean = text.replace(/R\$|\s/g, "");
  const brazilian = /^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/;
  const plain = /^\d+\.\d{1,2}$/;
  if (brazilian.test(clean)) return Number(clean.replaceAll(".", "").replace(",", "."));
  return plain.test(clean) ? Number(clean) : null;
}

export const dreamSchema = z.object({
  title: z.string().trim().min(1, "Dê um nome ao sonho.").max(160, "Use no máximo 160 caracteres."),
  description: z.string().trim().max(5000, "Use no máximo 5 mil caracteres."),
  category: z.enum(keysOf(dreamCategories)),
  priority: z.enum(["", "1", "2", "3"]),
  estimatedCost: z.string().trim().refine(
    (v) => { const n = v === "" ? 0 : parseMoney(v); return n !== null && n < 1e10; }, "Informe um valor como 1.500,00."),
});
export type DreamInput = z.infer<typeof dreamSchema>;

export const achieveSchema = z.object({
  achievedOn: z.iso.date("Informe a data.").refine((v) => v <= todayIn(), "Essa data ainda não chegou."),
  report: z.string().trim().max(20000, "O texto passou de 20 mil caracteres."),
});

export const achieveFormSchema = achieveSchema.extend({ asMemory: z.boolean() });
export type AchieveFormInput = z.infer<typeof achieveFormSchema>;
