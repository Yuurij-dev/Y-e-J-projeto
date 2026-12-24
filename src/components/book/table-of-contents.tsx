"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AwardIcon, BookHeartIcon, CalendarHeartIcon, DicesIcon, HistoryIcon, HomeIcon, MailIcon, MapIcon, SettingsIcon, StarIcon, type LucideIcon } from "lucide-react";
import { chapters } from "@/config/book";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  "/cantinho": HomeIcon, "/historia": BookHeartIcon, "/sonhos": StarIcon, "/conquistas": AwardIcon, "/cartas": MailIcon,
  "/mapa": MapIcon, "/calendario": CalendarHeartIcon, "/encontros": DicesIcon, "/retrospectiva": HistoryIcon,
};

const row = "flex min-h-11 items-center gap-3 rounded-sm px-3 py-2 font-phrase text-xl leading-tight transition-colors";

/** O menu: parte da capa do livro, com ícones dourados e o capítulo atual realçado. */
export function TableOfContents({ onNavigate, badges = {} }: { onNavigate?: () => void; badges?: Record<string, number> }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Sumário">
      <ol className="grid gap-0.5">
        {chapters.map(({ numeral, title, href }) => {
          const active = href && pathname.startsWith(href);
          const Icon = href ? icons[href] : undefined;
          const content = (
            <>
              {Icon && <Icon aria-hidden="true" className="size-5 shrink-0 text-gold" strokeWidth={1.6} />}
              <span className="flex-1">{title}</span>
              {href && badges[href] > 0 && (
                <span className="grid min-w-5 place-items-center rounded-full bg-gold px-1.5 font-title text-xs text-night">
                  {badges[href]}<span className="sr-only"> novidade{badges[href] > 1 ? "s" : ""}</span>
                </span>
              )}
              <span aria-hidden="true" className="font-title text-xs text-gold/70">{numeral}</span>
            </>
          );
          return (
            <li key={numeral} className="border-b border-gold/15 last:border-0">
              {href ? (
                <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined}
                  className={cn(row, "text-warm-white hover:bg-black/15 hover:text-gold", active && "bg-[#8a3a4d]/70 text-gold shadow-[inset_0_0_0_1px_#d6b77955]")}>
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
        className={cn(row, "mt-3 border-t border-gold/30 pt-3 text-warm-white hover:bg-black/15 hover:text-gold", pathname.startsWith("/ajustes") && "bg-[#8a3a4d]/70 text-gold")}>
        <SettingsIcon aria-hidden="true" className="size-5 shrink-0 text-gold" strokeWidth={1.6} />Ajustes do livro
      </Link>
    </nav>
  );
}
