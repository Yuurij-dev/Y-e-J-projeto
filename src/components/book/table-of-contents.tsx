"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { chapters } from "@/config/book";
import { cn } from "@/lib/utils";

const row = "flex min-h-11 items-baseline gap-2 py-2.5 font-phrase text-xl leading-tight";

/** O menu: um sumário, com pontilhado e numeração dos capítulos. */
export function TableOfContents({ onNavigate, badges = {} }: { onNavigate?: () => void; badges?: Record<string, number> }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Sumário">
      <ol>
        {chapters.map(({ numeral, title, href }) => {
          const active = href && pathname.startsWith(href);
          const content = (
            <>
              <span>{title}</span><span className="leader" aria-hidden="true" />
              {href && badges[href] > 0 && (
                <span className="grid min-w-5 place-items-center rounded-full bg-gold px-1.5 font-title text-xs text-night">
                  {badges[href]}<span className="sr-only"> novidade{badges[href] > 1 ? "s" : ""}</span>
                </span>
              )}
              <span className="font-title text-sm">{numeral}</span>
            </>
          );
          return (
            <li key={numeral}>
              {href ? (
                <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined}
                  className={cn(row, "text-warm-white hover:text-gold", active && "text-gold italic")}>
                  {content}
                </Link>
              ) : (
                <span className={cn(row, "text-muted-foreground/70")}>
                  {content}<span className="sr-only">(ainda não disponível)</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <Link href="/ajustes" onClick={onNavigate} aria-current={pathname.startsWith("/ajustes") ? "page" : undefined}
        className={cn(row, "mt-3 border-t text-warm-white hover:text-gold", pathname.startsWith("/ajustes") && "text-gold italic")}>
        Ajustes do livro
      </Link>
    </nav>
  );
}
