"use client";

import { useEffect, useLayoutEffect, useState, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { OpenBook } from "@/components/ornaments";
import { ButtonLink } from "@/components/ui/button-link";
import { book } from "@/config/book";
import { cn } from "@/lib/utils";

const DURATION = 1300;

/** A capa gira na lombada e revela a primeira página. Só transform e opacity,
 *  que a placa de vídeo anima sem recalcular a página. */
export function Cover() {
  const router = useRouter();
  const [opening, setOpening] = useState(false);
  // O Next mantém a capa montada ao sair: ela precisa estar fechada na volta.
  useLayoutEffect(() => () => setOpening(false), []);
  useEffect(() => {
    if (!opening) return;
    const timer = setTimeout(() => router.push("/cantinho"), DURATION);
    return () => clearTimeout(timer);
  }, [opening, router]);

  const open = (event: MouseEvent) => {
    // Nova aba, movimento reduzido ou sem JavaScript: o link funciona normalmente.
    if (event.ctrlKey || event.metaKey || event.shiftKey || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    setOpening(true);
  };

  return (
    <div className={cn("relative w-full max-w-[min(30rem,calc((100dvh-2rem)*0.74))] min-w-[min(18rem,100%)] perspective-[2200px] transition-transform ease-in-out",
      opening && "scale-105 sm:translate-x-[22%]")} style={{ transitionDuration: `${DURATION}ms` }}>
      <div aria-hidden="true" className="absolute inset-y-2 -right-2 w-6 bg-[repeating-linear-gradient(90deg,#e9dcc2_0_1px,#b9a582_1px_2px)]" />
      <div aria-hidden="true" className="paper absolute inset-y-2 right-0 left-0 grid place-content-center justify-items-center gap-4 p-10 text-center">
        <div className="frame-ink pointer-events-none absolute inset-5" />
        <p className="font-phrase text-3xl leading-snug text-balance italic">{book.writing}</p>
        <p className="font-script text-3xl text-bordeaux">{book.couple}</p>
      </div>
      <div className={cn("relative origin-left ease-[cubic-bezier(.45,.05,.3,1)] transition-transform transform-3d", opening && "-rotate-y-[168deg]")}
        style={{ transitionDuration: `${DURATION}ms` }}>
        <div className="leather relative flex aspect-[3/4] flex-col items-center justify-between p-[13%] text-center text-gold shadow-2xl shadow-black/70 backface-hidden">
          <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[7%] bg-linear-to-r from-black/45 via-black/10 to-black/35" />
          <div aria-hidden="true" className="frame-gold pointer-events-none absolute inset-y-[3.5%] right-[4%] left-[10%]" />
          <div className="pl-[6%]">
            <h1 className="font-title text-[clamp(1.5rem,6.5vmin,2.6rem)] leading-tight">Nosso<br />Mundinho</h1>
            <p className="mt-2 font-script text-[clamp(1.5rem,5vmin,2.1rem)] text-warm-white">{book.couple}</p>
          </div>
          <OpenBook className="w-[72%] translate-x-[4%] [--book-fill:#401c2b]" />
          <div className="relative pl-[6%]">
            <p className="font-phrase text-[clamp(1.2rem,3.6vmin,1.6rem)] text-warm-white italic">{book.opening}</p>
            <ButtonLink href="/cantinho" size="lg" className="mt-4" onClick={open} aria-disabled={opening || undefined}>Abrir nosso livro</ButtonLink>
          </div>
        </div>
        {/* Verso da capa */}
        <div aria-hidden="true" className="leather absolute inset-0 rotate-y-180 p-3 backface-hidden"><div className="paper size-full" /></div>
      </div>
    </div>
  );
}
