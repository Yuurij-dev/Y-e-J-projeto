import { z } from "zod";

export const capsuleSchema = z.object({
  title: z.string().trim().min(1, "Dê um nome à cápsula.").max(160, "Use no máximo 160 caracteres."),
  content: z.string().trim().max(50000, "Use no máximo 50 mil caracteres."),
  expectations: z.string().trim().max(20000, "Use no máximo 20 mil caracteres."),
  personalMessage: z.string().trim().max(20000, "Use no máximo 20 mil caracteres."),
  openOn: z.iso.date("Escolha o dia em que ela abre."),
  understood: z.literal(true, "Confirme que entendeu."),
}).refine((v) => v.content !== "" || v.expectations !== "" || v.personalMessage !== "", {
  path: ["content"], message: "Escreva ao menos um dos três textos.",
});
export type CapsuleInput = z.infer<typeof capsuleSchema>;

export const MAX_CAPSULE_PHOTOS = 12;
