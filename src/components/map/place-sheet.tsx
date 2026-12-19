"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { HeartIcon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDelete } from "@/components/form/confirm-delete";
import { PhotoAlbum } from "@/components/media/lightbox";
import { Print } from "@/components/media/print";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Input } from "@/components/ui/input";
import { placeCategories } from "@/config/labels";
import { formatLongDate } from "@/lib/dates";
import { checkFile, IMAGE_ACCEPT, uploadAll } from "@/lib/media/upload";
import { addPlacePhotos, deletePlace, removePlacePhoto, setPlaceFavorite } from "@/lib/places/actions";
import type { Place } from "@/lib/places/queries";
import { MAX_PLACE_PHOTOS } from "@/lib/places/schemas";
import { cn } from "@/lib/utils";
import { PlaceDialog } from "./place-dialog";

/** A ficha de um lugar: fotos, memórias ligadas a ele e as ações. */
export function PlaceSheet({ place, coupleId, onGone }: { place: Place; coupleId: string; onGone: () => void }) {
  const [pending, startTransition] = useTransition();
  const [sending, setSending] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const toggleFavorite = () => startTransition(async () => {
    const result = await setPlaceFavorite(place.id, !place.favorite);
    if (!result.ok) toast.error(result.message);
  });
  const remove = (path: string) => startTransition(async () => {
    const result = await removePlacePhoto(place.id, path);
    if (!result.ok) toast.error(result.message);
  });
  const send = async (files: File[]) => {
    const room = MAX_PLACE_PHOTOS - place.photos.length;
    const valid = files.filter((f) => { const problem = f.type.startsWith("image/") ? checkFile(f) : "Use só fotos."; if (problem) toast.error(`${f.name}: ${problem}`); return !problem; });
    if (valid.length > room) toast.error(`Cabem mais ${room} ${room === 1 ? "foto" : "fotos"} neste lugar.`);
    const chosen = valid.slice(0, Math.max(room, 0));
    if (!chosen.length) return;
    setSending(true);
    try {
      const { uploaded, failures } = await uploadAll(chosen, coupleId, "places", place.id);
      failures.forEach((f) => toast.error(f.message));
      if (uploaded.length) {
        const result = await addPlacePhotos(place.id, uploaded.map((u) => u.path));
        if (!result.ok) toast.error(result.message);
      }
    } catch {
      toast.error("A conexão caiu. Tente de novo.");
    }
    setSending(false);
    if (input.current) input.current.value = "";
  };

  return (
    <article aria-labelledby="ficha" className="grid min-w-0 content-start gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="ficha" className="font-phrase text-3xl leading-tight break-words text-wine">{place.name}</h2>
          <p className="mt-1 text-sm">
            {placeCategories[place.category]}, {place.status === "visited" ? `já fomos${place.visitedOn ? ` em ${formatLongDate(place.visitedOn)}` : ""}` : "queremos conhecer"}
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={toggleFavorite} disabled={pending} aria-pressed={place.favorite} aria-label={`Favoritar ${place.name}`}>
          <HeartIcon className={cn("size-5 text-bordeaux", place.favorite && "fill-bordeaux")} />
        </Button>
      </div>
      {place.address && <p className="text-sm break-words">{place.address}</p>}
      {place.description && <p className="leading-relaxed break-words whitespace-pre-line">{place.description}</p>}

      <section aria-label="Fotos do lugar">
        {place.photos.length > 0 && (
          <PhotoAlbum className="grid-cols-3 gap-3" items={place.photos.map((p, i) => ({
            id: p.path, type: "image", full: p.full, thumb: p.thumb, width: null, height: null, title: `${place.name}, foto ${i + 1}`,
          }))} />
        )}
        <div className="mt-3 grid gap-2">
          {place.photos.length < MAX_PLACE_PHOTOS && (
            <label className="grid gap-1 text-sm">{place.photos.length ? "Adicionar fotos" : "Fotos deste lugar (opcional)"}
              <Input ref={input} type="file" accept={IMAGE_ACCEPT} multiple disabled={sending} className="py-2 text-sm"
                onChange={(e) => void send([...(e.target.files ?? [])])} />
            </label>
          )}
          {sending && <p role="status" className="text-sm">Enviando as fotos…</p>}
          {place.photos.length > 0 && (
            <details>
              <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm underline underline-offset-4">Remover fotos</summary>
              <ul className="mt-2 grid grid-cols-3 gap-3">
                {place.photos.map((p, i) => (
                  <li key={p.path} className="grid gap-1">
                    <Print square media={{ type: "image", thumb: p.thumb, width: null, height: null }} alt="" />
                    <Button variant="ghost" size="sm" className="text-destructive" disabled={pending} onClick={() => remove(p.path)}>Remover {i + 1}</Button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </section>

      <section aria-labelledby="ligadas">
        <h3 id="ligadas" className="font-title text-lg text-bordeaux">Memórias daqui</h3>
        {place.memories.length === 0
          ? <p className="mt-1 text-sm leading-relaxed">Nenhuma memória ligada a este lugar ainda.</p>
          : (
            <ul className="mt-1 divide-y divide-gold-ink/40">
              {place.memories.map((m) => (
                <li key={m.id}>
                  <Link href={`/historia/${m.id}`} className="block min-h-11 py-2 hover:underline hover:underline-offset-4">
                    <span className="block font-phrase text-lg italic">{formatLongDate(m.date)}</span>
                    <span className="font-title text-wine">{m.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        <ButtonLink href={`/historia/nova?lugar=${place.id}`} variant="outline" className="mt-2">Escrever uma memória daqui</ButtonLink>
      </section>

      <div className="-ml-1 flex flex-wrap gap-2 border-t border-gold-ink/40 pt-3">
        <PlaceDialog place={place} />
        <ConfirmDelete action={async () => { const r = await deletePlace(place.id); if (r.ok) onGone(); return r; }} title="Apagar este lugar?"
          description="O lugar e as fotos dele somem do mapa. As memórias continuam, só deixam de apontar para ele." confirm="Apagar lugar" />
      </div>
    </article>
  );
}
