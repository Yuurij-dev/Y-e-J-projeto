import { z } from "zod";
import { keysOf, memoryCategories } from "@/config/labels";
import { todayIn } from "@/lib/dates";

export const memorySchema = z.object({
  title: z.string().trim().min(1, "Dê um título à memória.").max(160, "Use no máximo 160 caracteres."),
  memoryDate: z.iso.date("Informe a data.").refine((v) => v <= todayIn(), "Essa data ainda não chegou."),
  category: z.enum(keysOf(memoryCategories)),
  placeId: z.union([z.literal(""), z.uuid("Lugar inválido.")]),
  locationName: z.string().trim().max(200, "Use no máximo 200 caracteres."),
  description: z.string().trim().max(20000, "O texto passou de 20 mil caracteres."),
});
export type MemoryInput = z.infer<typeof memorySchema>;

export const uploadedMediaSchema = z.array(z.object({
  path: z.string().max(300),
  mediaType: z.enum(["image", "video"]),
  mimeType: z.string().max(100),
  size: z.number().int().nonnegative(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
})).min(1).max(100);
