import { z } from "zod";
import { keysOf, placeCategories } from "@/config/labels";
import { todayIn } from "@/lib/dates";

export const placeSchema = z.object({
  name: z.string().trim().min(1, "Dê um nome ao lugar.").max(120, "Use no máximo 120 caracteres."),
  address: z.string().trim().max(300, "Use no máximo 300 caracteres."),
  latitude: z.number("Marque o lugar no mapa.").min(-90).max(90),
  longitude: z.number("Marque o lugar no mapa.").min(-180).max(180),
  category: z.enum(keysOf(placeCategories)),
  status: z.enum(["visited", "wishlist"]),
  visitedOn: z.union([z.literal(""), z.iso.date("Data inválida.")]),
  description: z.string().trim().max(5000, "Use no máximo 5 mil caracteres."),
}).refine((v) => v.visitedOn === "" || v.visitedOn <= todayIn(), { path: ["visitedOn"], message: "Essa data ainda não chegou." });
export type PlaceInput = z.infer<typeof placeSchema>;

export const MAX_PLACE_PHOTOS = 12;
