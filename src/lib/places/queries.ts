import "server-only";
import { isKey, placeCategories, type PlaceCategory } from "@/config/labels";
import { signMedia } from "@/lib/media/sign";
import { createClient } from "@/lib/supabase/server";

export type Place = {
  id: string; name: string; address: string | null; lat: number; lng: number; category: PlaceCategory;
  status: "visited" | "wishlist"; favorite: boolean; visitedOn: string | null; description: string | null;
  photos: { path: string; full: string; thumb: string }[];
  memories: { id: string; title: string; date: string }[];
};

export async function listPlaces(): Promise<Place[]> {
  const supabase = await createClient();
  const [places, memories] = await Promise.all([
    supabase.from("places").select("id, name, address, latitude, longitude, category, status, is_favorite, visited_on, description, photo_paths")
      .order("name").limit(1000),
    supabase.from("memories").select("id, title, memory_date, place_id").not("place_id", "is", null).order("memory_date", { ascending: false }).limit(2000),
  ]);
  if (places.error) throw new Error(`Falha ao ler o mapa: ${places.error.message}`);
  if (memories.error) throw new Error(`Falha ao ler as memórias: ${memories.error.message}`);
  const signed = await signMedia(places.data.flatMap((p) => p.photo_paths));
  return places.data.map((p): Place => ({
    id: p.id, name: p.name, address: p.address, lat: Number(p.latitude), lng: Number(p.longitude),
    category: isKey(placeCategories, p.category) ? p.category : "other", status: p.status === "visited" ? "visited" : "wishlist",
    favorite: p.is_favorite, visitedOn: p.visited_on, description: p.description,
    photos: p.photo_paths.flatMap((path) => { const s = signed.get(path); return s ? [{ path, ...s }] : []; }),
    memories: memories.data.filter((m) => m.place_id === p.id).map((m) => ({ id: m.id, title: m.title, date: m.memory_date })),
  }));
}

/** Só nome e id, para o seletor do formulário de memória. */
export async function listPlaceOptions() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("places").select("id, name").order("name").limit(1000);
  if (error) throw new Error(`Falha ao ler os lugares: ${error.message}`);
  return data;
}
