"use client";

import { useLayoutEffect, useMemo, useState } from "react";
import { placeCategories } from "@/config/labels";
import type { Place } from "@/lib/places/queries";
import { cn } from "@/lib/utils";
import { PlacesMap } from "./lazy";
import { PlaceSheet } from "./place-sheet";

/** O mapa, a lista (também para quem navega por teclado) e a ficha do lugar escolhido. */
export function MapBoard({ places, coupleId }: { places: Place[]; coupleId: string }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // O Next mantém a página montada ao sair; ela volta sem ficha aberta.
  useLayoutEffect(() => () => setSelectedId(null), []);
  const pins = useMemo(() => places.map((p) => ({ id: p.id, name: p.name, lat: p.lat, lng: p.lng, status: p.status, favorite: p.favorite })), [places]);
  const selected = places.find((p) => p.id === selectedId) ?? null;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <div className="paper-bound h-[22rem] border-2 border-gold-ink sm:h-[30rem] lg:h-[34rem]">
          <PlacesMap pins={pins} selectedId={selectedId} onSelect={setSelectedId} />
        </div>
        <p className="mt-2 flex flex-wrap gap-x-5 text-sm">
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="size-3 rounded-full border-2 border-wine bg-gold" />Já fomos</span>
          <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="size-3 rounded-full border-2 border-dashed border-bordeaux bg-warm-white" />Queremos conhecer</span>
        </p>
      </div>
      <div className="min-w-0">
        {selected ? (
          <>
            <button type="button" onClick={() => setSelectedId(null)} className="mb-3 inline-flex min-h-11 items-center underline underline-offset-4">Voltar à lista</button>
            <PlaceSheet key={selected.id} place={selected} coupleId={coupleId} onGone={() => setSelectedId(null)} />
          </>
        ) : (
          <ul aria-label="Lugares" className="divide-y divide-gold-ink/40 border-y border-gold-ink/40">
            {places.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => setSelectedId(p.id)} className={cn("flex min-h-14 w-full items-baseline justify-between gap-3 py-2 text-left hover:text-bordeaux")}>
                  <span className="min-w-0 font-phrase text-xl leading-snug break-words text-wine">{p.name}{p.favorite && <span className="sr-only"> (favorito)</span>}</span>
                  <span className="shrink-0 text-sm">{p.status === "visited" ? "Já fomos" : placeCategories[p.category]}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
