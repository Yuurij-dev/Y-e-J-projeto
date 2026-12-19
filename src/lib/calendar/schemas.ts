import { z } from "zod";
import { eventCategories, keysOf } from "@/config/labels";

export const eventSchema = z.object({
  title: z.string().trim().min(1, "Dê um nome à data.").max(160, "Use no máximo 160 caracteres."),
  description: z.string().trim().max(5000, "Use no máximo 5 mil caracteres."),
  eventDate: z.iso.date("Informe a data."),
  endDate: z.union([z.literal(""), z.iso.date("Data inválida.")]),
  category: z.enum(keysOf(eventCategories)),
  repeatsYearly: z.boolean(),
  remindDaysBefore: z.enum(["", "0", "1", "3", "7", "14", "30"]),
}).refine((v) => v.endDate === "" || v.endDate >= v.eventDate, {
  path: ["endDate"], message: "O fim não pode ser antes do começo.",
});
export type EventInput = z.infer<typeof eventSchema>;
