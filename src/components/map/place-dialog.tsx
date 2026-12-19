"use client";

import { useId, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Field, NativeSelect } from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { placeCategories } from "@/config/labels";
import type { Place } from "@/lib/places/queries";
import { savePlace } from "@/lib/places/actions";
import { placeSchema, type PlaceInput } from "@/lib/places/schemas";
import { LocationPicker } from "./lazy";

type Found = { name: string; address: string; lat: number; lng: number };

export function PlaceDialog({ place, onSaved }: { place?: Place; onSaved?: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size={place ? "default" : "lg"} variant={place ? "ghost" : "default"} />}>
        {place ? "Editar" : "Novo lugar"}
      </DialogTrigger>
      <DialogContent className="paper max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 text-base sm:max-w-xl sm:p-8">
        <DialogTitle className="font-title text-2xl text-wine">{place ? "Editar lugar" : "Um lugar para nós"}</DialogTitle>
        <PlaceForm place={place} onDone={(id) => { setOpen(false); onSaved?.(id); }} />
      </DialogContent>
    </Dialog>
  );
}

async function search(text: string): Promise<Found[]> {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=pt-BR&q=${encodeURIComponent(text)}`;
  const response = await fetch(url, { referrerPolicy: "strict-origin-when-cross-origin" });
  if (!response.ok) throw new Error("busca");
  const rows: { name?: string; display_name: string; lat: string; lon: string }[] = await response.json();
  return rows.map((r) => ({ name: r.name || r.display_name.split(",")[0], address: r.display_name, lat: Number(r.lat), lng: Number(r.lon) }));
}

const round = (n: number) => Math.round(n * 1e6) / 1e6;

function PlaceForm({ place, onDone }: { place?: Place; onDone: (id: string) => void }) {
  const id = useId();
  const [failure, setFailure] = useState<string>();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Found[] | null>(null);
  const [searching, setSearching] = useState(false);
  const { register, handleSubmit, setValue, getValues, control, formState: { errors, isSubmitting } } = useForm<PlaceInput>({
    resolver: zodResolver(placeSchema),
    defaultValues: {
      name: place?.name ?? "", address: place?.address ?? "", category: place?.category ?? "other", status: place?.status ?? "wishlist",
      visitedOn: place?.visitedOn ?? "", description: place?.description ?? "",
      ...(place ? { latitude: place.lat, longitude: place.lng } : {}),
    },
  });
  const [lat, lng, status] = useWatch({ control, name: ["latitude", "longitude", "status"] });
  const point = typeof lat === "number" && typeof lng === "number" ? { lat, lng } : null;
  const pick = (la: number, ln: number) => {
    setValue("latitude", round(la), { shouldValidate: true });
    setValue("longitude", round(ln), { shouldValidate: true });
  };

  const runSearch = async () => {
    if (query.trim().length < 3) return;
    setSearching(true);
    setResults(null);
    try { setResults(await search(query.trim())); } catch { toast.error("A busca não respondeu. Toque no mapa para marcar o lugar."); }
    setSearching(false);
  };
  const choose = (found: Found) => {
    pick(found.lat, found.lng);
    if (!getValues("name")) setValue("name", found.name.slice(0, 120));
    setValue("address", found.address.slice(0, 300));
    setResults(null);
  };

  const onSubmit = handleSubmit(async (values) => {
    setFailure(undefined);
    try {
      const saved = await savePlace(place?.id ?? null, values);
      if (!saved.ok) return setFailure(saved.message);
      toast.success("Lugar salvo.");
      onDone(saved.data!);
    } catch {
      setFailure("A conexão caiu. Tente de novo.");
    }
  });

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="grid gap-5">
      <fieldset className="grid gap-3">
        <legend className="mb-2 text-sm font-medium">Onde fica</legend>
        <div className="flex gap-2">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Procure um endereço ou lugar" aria-label="Procurar no mapa"
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void runSearch(); } }} />
          <Button type="button" variant="outline" size="lg" onClick={runSearch} disabled={searching}>{searching ? "Buscando…" : "Buscar"}</Button>
        </div>
        {results && (results.length === 0
          ? <p className="text-sm">Nada encontrado. Tente outro nome ou toque no mapa.</p>
          : (
            <ul className="divide-y divide-gold-ink/40 border-y border-gold-ink/40">
              {results.map((r) => (
                <li key={`${r.lat},${r.lng}`}>
                  <button type="button" onClick={() => choose(r)} className="min-h-11 w-full py-2 text-left text-sm hover:text-bordeaux">{r.address}</button>
                </li>
              ))}
            </ul>
          ))}
        <LocationPicker value={point} onPick={pick} />
        <p className={`text-sm ${errors.latitude || errors.longitude ? "text-destructive" : ""}`}>
          {errors.latitude || errors.longitude ? "Marque o lugar no mapa." : point ? "Lugar marcado. Toque em outro ponto para mudar." : "Busque ou toque no mapa para marcar. A busca usa o OpenStreetMap."}
        </p>
      </fieldset>
      <Field id={`${id}-nome`} label="Nome do lugar" error={errors.name?.message}>{(p) => <Input {...p} {...register("name")} />}</Field>
      <Field id={`${id}-endereco`} label="Endereço (opcional)" error={errors.address?.message}>{(p) => <Input {...p} {...register("address")} />}</Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${id}-categoria`} label="Tipo">{(p) => <NativeSelect options={placeCategories} {...p} {...register("category")} />}</Field>
        <Field id={`${id}-situacao`} label="Situação">
          {(p) => <NativeSelect options={{ wishlist: "Queremos conhecer", visited: "Já fomos" }} {...p} {...register("status")} />}
        </Field>
        {status === "visited" && (
          <Field id={`${id}-dia`} label="Quando fomos (opcional)" error={errors.visitedOn?.message}>{(p) => <Input type="date" {...p} {...register("visitedOn")} />}</Field>
        )}
      </div>
      <Field id={`${id}-texto`} label="Anotações (opcional)" error={errors.description?.message}>{(p) => <Textarea {...p} {...register("description")} />}</Field>
      {failure && <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">{failure}</p>}
      <div><Button type="submit" size="lg" disabled={isSubmitting}>{isSubmitting ? "Salvando…" : "Salvar lugar"}</Button></div>
    </form>
  );
}
