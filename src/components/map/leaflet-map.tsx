"use client";

import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

export type Pin = { id: string; name: string; lat: number; lng: number; status: "visited" | "wishlist"; favorite: boolean };

/** O Next mantém a página montada, escondida, ao sair dela, e o Leaflet não se refaz sobre o mesmo
 *  elemento. Ao sair, o número muda e o mapa vira outro (com outro elemento); ao voltar, nasce limpo. */
function useFreshMap() {
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => setVisit((n) => n + 1), []);
  return visit;
}

const BRAZIL: L.LatLngTuple = [-14.2, -51.9];
const PIN = "M17 41C17 41 3 26 3 15a14 14 0 0 1 28 0c0 11-14 26-14 26z";

/** Visitado: selo dourado cheio, com um visto. Desejado: pergaminho vazado, tracejado. */
function icon(status: Pin["status"], favorite: boolean, selected: boolean) {
  const visited = status === "visited";
  const body = visited
    ? `<path d="${PIN}" fill="#d6b779" stroke="#401c2b" stroke-width="2"/><path d="M11 15l4 4 8-8" fill="none" stroke="#401c2b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="${PIN}" fill="#f5ebdd" stroke="#702d3d" stroke-width="2.2" stroke-dasharray="4 3"/><circle cx="17" cy="15" r="4.5" fill="none" stroke="#702d3d" stroke-width="2"/>`;
  const star = favorite ? `<path d="M29 1l2 4.4 4.8.5-3.6 3.2 1 4.7L29 11.4l-4.2 2.4 1-4.7-3.6-3.2 4.8-.5z" fill="#702d3d" stroke="#f5ebdd" stroke-width="1"/>` : "";
  return L.divIcon({
    className: `mundinho-pin${selected ? " is-selected" : ""}`,
    html: `<svg width="34" height="42" viewBox="0 0 38 42" aria-hidden="true">${body}${star}</svg>`,
    iconSize: [34, 42], iconAnchor: [17, 41],
  });
}

function Tiles() {
  return (
    <TileLayer className="mundinho-tiles" maxZoom={19} referrerPolicy="strict-origin-when-cross-origin"
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>'
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
  );
}

function Frame({ pins, selectedId }: { pins: Pin[]; selectedId: string | null }) {
  const map = useMap();
  const key = pins.map((p) => p.id).join();
  useEffect(() => {
    if (pins.length === 0) return;
    map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng] as L.LatLngTuple)), { padding: [48, 48], maxZoom: 13 });
    // Só reenquadra quando o conjunto de lugares muda, não a cada seleção.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  useEffect(() => {
    const chosen = pins.find((p) => p.id === selectedId);
    if (chosen) map.flyTo([chosen.lat, chosen.lng], Math.max(map.getZoom(), 12), { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, map]);
  return null;
}

export function PlacesMap({ pins, selectedId, onSelect }: { pins: Pin[]; selectedId: string | null; onSelect: (id: string) => void }) {
  const visit = useFreshMap();
  return (
    <MapContainer key={visit} center={BRAZIL} zoom={4} scrollWheelZoom className="size-full" aria-label="Mapa dos nossos lugares">
      <Tiles />
      <Frame pins={pins} selectedId={selectedId} />
      {pins.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={icon(p.status, p.favorite, p.id === selectedId)} title={p.name} alt={p.name}
          zIndexOffset={p.id === selectedId ? 1000 : 0} eventHandlers={{ click: () => onSelect(p.id) }} />
      ))}
    </MapContainer>
  );
}

function Clicks({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}
function Fly({ to }: { to: L.LatLngTuple | null }) {
  const map = useMap();
  useEffect(() => { if (to) map.flyTo(to, Math.max(map.getZoom(), 15), { duration: 0.6 }); }, [to, map]);
  return null;
}

/** Mapa pequeno para marcar o lugar com um toque. */
export function LocationPicker({ value, onPick }: { value: { lat: number; lng: number } | null; onPick: (lat: number, lng: number) => void }) {
  const marker = useMemo(() => icon("wishlist", false, true), []);
  const visit = useFreshMap();
  return (
    <MapContainer key={visit} center={value ? [value.lat, value.lng] : BRAZIL} zoom={value ? 15 : 4} className="h-56 w-full" aria-label="Toque no mapa para marcar o lugar">
      <Tiles />
      <Clicks onPick={onPick} />
      <Fly to={value ? [value.lat, value.lng] : null} />
      {value && <Marker position={[value.lat, value.lng]} icon={marker} keyboard={false} />}
    </MapContainer>
  );
}
