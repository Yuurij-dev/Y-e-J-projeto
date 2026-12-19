import { z } from "zod";

export const quoteSchema = z.object({
  content: z.string().trim().min(1, "Escreva a frase.").max(500, "Use no máximo 500 caracteres."),
});
