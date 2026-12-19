"use client";

import dynamic from "next/dynamic";

/** O Leaflet mexe na janela do navegador: só carrega depois que a página abre. */
const loading = (height: string) => function Loading() {
  return <div role="status" aria-busy="true" className={`${height} w-full animate-pulse bg-parchment/70`}><span className="sr-only">Abrindo o mapa…</span></div>;
};

export const PlacesMap = dynamic(() => import("./leaflet-map").then((m) => m.PlacesMap), { ssr: false, loading: loading("h-full") });
export const LocationPicker = dynamic(() => import("./leaflet-map").then((m) => m.LocationPicker), { ssr: false, loading: loading("h-56") });
