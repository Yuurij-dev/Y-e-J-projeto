import { z } from "zod";
import { todayIn } from "@/lib/dates";

export const letterSchema = z.object({
  title: z.string().trim().min(1, "Dê um título à carta.").max(160, "Use no máximo 160 caracteres."),
  content: z.string().trim().min(1, "Escreva a carta.").max(50000, "A carta passou de 50 mil caracteres."),
  letterDate: z.iso.date("Informe a data.").refine((v) => v <= todayIn(), "Essa data ainda não chegou."),
});
export type LetterInput = z.infer<typeof letterSchema>;

export const MAX_LETTER_PHOTOS = 6;
