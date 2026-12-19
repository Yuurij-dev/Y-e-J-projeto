"use client";

import { useLayoutEffect, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Print } from "./print";

export type LightboxItem = {
  id: string; type: "image" | "video"; full: string; thumb: string; width: number | null; height: number | null;
  title: string; href?: string;
};

/** Álbum de fotos: a grade de impressões e a ampliação, navegável por teclado. */
export function PhotoAlbum({ items, className }: { items: LightboxItem[]; className?: string }) {
  const [index, setIndex] = useState<number | null>(null);
  // A página continua montada ao navegar; a ampliação não deve reaparecer aberta.
  useLayoutEffect(() => () => setIndex(null), []);
  const item = index === null ? undefined : items[index];
  const go = (step: number) => setIndex((i) => (i === null ? i : (i + step + items.length) % items.length));
  const onKeyDown = (event: KeyboardEvent) => {
    if (items.length < 2 || event.target instanceof HTMLVideoElement) return;
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  };

  return (
    <>
      <ul className={cn("columns-2 gap-4 md:columns-3 md:gap-6", className)}>
        {items.map((photo, i) => (
          <li key={photo.id} className="mb-4 break-inside-avoid md:mb-6">
            <button type="button" onClick={() => setIndex(i)} className="block w-full cursor-zoom-in focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-bordeaux"
              aria-label={`Ampliar ${photo.type === "video" ? "vídeo" : "foto"} ${i + 1} de ${items.length}: ${photo.title}`}>
              <Print media={photo} alt="" />
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={item !== undefined} onOpenChange={(open) => { if (!open) setIndex(null); }}>
        {item && (
          <DialogContent onKeyDown={onKeyDown} className="flex h-dvh max-w-full flex-col gap-3 bg-night p-3 text-warm-white ring-0 sm:max-w-full sm:p-6">
            <DialogTitle className="pr-12 font-title text-base leading-snug text-gold sm:text-lg">{item.title}</DialogTitle>
            <div className="relative min-h-0 flex-1">
              {item.type === "video" ? (
                <video key={item.id} src={item.full} controls autoPlay playsInline className="absolute inset-0 size-full object-contain" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={item.id} src={item.full} alt={item.title} className="absolute inset-0 size-full object-contain" />
              )}
            </div>
            <div className="flex min-h-11 items-center justify-between gap-3">
              {items.length > 1 ? (
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={() => go(-1)} aria-label="Anterior"><ChevronLeftIcon /></Button>
                  <span aria-live="polite">{index! + 1} de {items.length}</span>
                  <Button variant="ghost" size="icon" onClick={() => go(1)} aria-label="Próxima"><ChevronRightIcon /></Button>
                </div>
              ) : <span />}
              {item.href && <Link href={item.href} className="py-2 text-gold underline underline-offset-4">Abrir a memória</Link>}
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
