import Image from "next/image";
import { cn } from "@/lib/utils";

/** Os recursos ilustrados do livro (public/assets). Cada peça é independente e decorativa. */
export const art = {
  rosa: { src: "/assets/flowers/rosa-unica.webp", w: 700, h: 700 },
  buque: { src: "/assets/flowers/buque-rosas.webp", w: 700, h: 700 },
  buqueGrande: { src: "/assets/flowers/buque-rosas-grande.webp", w: 525, h: 700 },
  rosaHaste: { src: "/assets/flowers/rosa-com-haste.webp", w: 700, h: 700 },
  ramo: { src: "/assets/flowers/ramo-flores-pequenas.webp", w: 700, h: 700 },
  petalas: { src: "/assets/flowers/petalas-e-folhas.webp", w: 700, h: 700 },
  cantoSE: { src: "/assets/ornaments/canto-superior-esquerdo.webp", w: 900, h: 900 },
  cantoSD: { src: "/assets/ornaments/canto-superior-direito.webp", w: 900, h: 900 },
  cantoIE: { src: "/assets/ornaments/canto-inferior-esquerdo.webp", w: 900, h: 900 },
  cantoID: { src: "/assets/ornaments/canto-inferior-direito.webp", w: 900, h: 900 },
  selo: { src: "/assets/icons/selo-de-cera-coracao.webp", w: 360, h: 360 },
  coracao: { src: "/assets/icons/coracao-bordo.webp", w: 360, h: 360 },
  estrela: { src: "/assets/icons/estrela-dourada.webp", w: 360, h: 360 },
  laco: { src: "/assets/icons/laco-bordo.webp", w: 360, h: 360 },
  envelopeFechado: { src: "/assets/envelopes/envelope-fechado-com-selo.webp", w: 720, h: 720 },
  envelopeAberto: { src: "/assets/envelopes/envelope-aberto-com-selo.webp", w: 720, h: 720 },
  envelopeLaco: { src: "/assets/envelopes/envelope-com-laco-e-selo.webp", w: 720, h: 720 },
  molduraDourada: { src: "/assets/frames/moldura-dourada-1.webp", w: 540, h: 720 },
  molduraPapel: { src: "/assets/frames/moldura-papel.webp", w: 540, h: 720 },
  polaroid: { src: "/assets/frames/moldura-polaroid.webp", w: 540, h: 720 },
} as const;

export type ArtName = keyof typeof art;

export function Art({ name, className }: { name: ArtName; className?: string }) {
  const a = art[name];
  return <Image src={a.src} width={a.w} height={a.h} alt="" aria-hidden="true" unoptimized draggable={false} className={cn("pointer-events-none select-none", className)} />;
}

/** Enfeites nos cantos da página: cantoneiras douradas e rosas bordô. */
export function PageCorners() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <Art name="cantoSE" className="absolute top-1 left-1 w-24 opacity-90 sm:w-32 lg:w-40" />
      <Art name="cantoIE" className="absolute bottom-1 left-1 w-24 opacity-90 sm:w-32 lg:w-40" />
      <Art name="cantoID" className="absolute right-1 bottom-1 w-24 opacity-90 sm:w-32 lg:w-40" />
      <Art name="rosa" className="absolute -top-3 -right-3 w-20 -rotate-12 drop-shadow-md sm:w-28 lg:w-36" />
      <Art name="buque" className="absolute -right-4 -bottom-4 w-24 rotate-6 drop-shadow-md sm:w-32 lg:w-44" />
    </div>
  );
}

/** Dois corações entrelaçados, o símbolo da capa. */
export function TwinHearts({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 120 90" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M44 78C20 60 8 46 8 30C8 18 17 10 28 10C36 10 42 14 46 21C50 14 56 10 64 10C75 10 84 18 84 30C84 46 70 60 46 78Z" transform="translate(0 -2)" />
      <path d="M76 82C52 64 40 50 40 34C40 22 49 14 60 14C68 14 74 18 78 25C82 18 88 14 96 14C107 14 116 22 116 34C116 50 102 64 78 82Z" transform="translate(0 -4)" />
    </svg>
  );
}
