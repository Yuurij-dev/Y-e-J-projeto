import { PlayIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Shown = { type: "image" | "video"; thumb: string; width: number | null; height: number | null };

/** Uma fotografia impressa, colada na página. Não usa next/image de propósito:
 *  o otimizador guardaria cópias públicas de fotos privadas; a versão pequena
 *  já é gerada no envio. */
export function Print({ media, alt, className, square }: { media: Shown; alt: string; className?: string; square?: boolean }) {
  const ratio = !square && media.width && media.height ? `${media.width} / ${media.height}` : "1";
  const fill = "absolute inset-0 size-full object-cover";
  return (
    <span className={cn("relative block border border-[#e5dac4] bg-[#fbf6ec] p-2 pb-7 shadow-[0_8px_16px_-4px_#3a200c66,0_1px_2px_#3a200c55]", className)}>
      <span aria-hidden="true" className="absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 rotate-[-3deg] bg-gold/45 shadow-sm" />
      <span className="relative block overflow-hidden bg-muted" style={{ aspectRatio: ratio }}>
        {media.type === "video" ? (
          <>
            <video src={`${media.thumb}#t=0.1`} preload="metadata" muted playsInline className={fill} aria-label={alt} />
            <span className="absolute inset-0 m-auto grid size-12 place-items-center rounded-full bg-night/70 text-gold"><PlayIcon aria-hidden="true" /></span>
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={media.thumb} alt={alt} loading="lazy" decoding="async" className={fill} />
        )}
      </span>
    </span>
  );
}
