import { z } from "zod";
import { goalCategories, keysOf } from "@/config/labels";

export const goalSchema = z.object({
  name: z.string().trim().min(1, "Dê um nome à meta.").max(160, "Use no máximo 160 caracteres."),
  description: z.string().trim().max(5000, "Use no máximo 5 mil caracteres."),
  category: z.enum(keysOf(goalCategories)),
  deadline: z.union([z.literal(""), z.iso.date("Data inválida.")]),
});
export type GoalInput = z.infer<typeof goalSchema>;

export const goalUpdateSchema = z.object({
  progress: z.string().trim().regex(/^\d{1,3}$/, "Informe um número de 0 a 100.")
    .refine((v) => Number(v) <= 100, "O máximo é 100."),
  note: z.string().trim().max(2000, "Use no máximo 2 mil caracteres."),
});
export type GoalUpdateInput = z.infer<typeof goalUpdateSchema>;
