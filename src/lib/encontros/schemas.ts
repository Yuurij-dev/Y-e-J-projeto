import { z } from "zod";
import { dateBudgets, dateCategories, dateDurations, dateSettings, keysOf } from "@/config/labels";
import { todayIn } from "@/lib/dates";

export const ideaSchema = z.object({
  title: z.string().trim().min(1, "Dê um nome ao encontro.").max(160, "Use no máximo 160 caracteres."),
  description: z.string().trim().max(2000, "Use no máximo 2 mil caracteres."),
  category: z.enum(keysOf(dateCategories)),
  budget: z.enum(keysOf(dateBudgets)),
  setting: z.enum(keysOf(dateSettings)),
  duration: z.enum(keysOf(dateDurations)),
});
export type IdeaInput = z.infer<typeof ideaSchema>;

export const planSchema = z.object({ plannedFor: z.union([z.literal(""), z.iso.date("Data inválida.")]) });
export const finishSchema = z.object({
  doneOn: z.iso.date("Informe o dia.").refine((v) => v <= todayIn(), "Essa data ainda não chegou."),
  notes: z.string().trim().max(5000, "Use no máximo 5 mil caracteres."),
});
