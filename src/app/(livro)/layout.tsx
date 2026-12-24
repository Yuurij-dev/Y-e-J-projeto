import Link from "next/link";
import { Suspense } from "react";
import { PageCorners } from "@/components/book/art";
import { ChaptersNav } from "@/components/book/chapters-nav";
import { PageMarks } from "@/components/book/page-frame";
import { TwinHearts } from "@/components/book/art";
import { book } from "@/config/book";

/** O livro: capa de couro com o sumário na lateral e o miolo de duas páginas à direita. */
export default function BookLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="p-1.5 sm:p-3 lg:p-5">
      <a href="#pagina" className="sr-only z-50 bg-gold px-4 py-3 text-night focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Pular para a página
      </a>
      <div className="book leather mx-auto max-w-[100rem] lg:grid lg:grid-cols-[18.5rem_1fr] lg:gap-3 lg:p-4">
        <header className="flex items-center justify-between px-2 py-1 lg:sticky lg:top-5 lg:block lg:h-[calc(100dvh-3.5rem)] lg:overflow-y-auto lg:px-5 lg:py-6">
          <Link href="/cantinho" className="flex items-center gap-3 font-title text-lg text-gold lg:mb-7 lg:flex-col lg:text-center lg:text-2xl lg:leading-tight">
            <TwinHearts className="h-9 w-12 lg:h-14 lg:w-20" />
            <span className="lg:block">{book.title}</span>
            <span className="hidden font-phrase text-base text-warm-white italic lg:block">{book.subtitle}</span>
          </Link>
          <div className="hidden lg:block"><Suspense><ChaptersNav /></Suspense></div>
          <div className="lg:hidden"><Suspense><ChaptersNav mobile /></Suspense></div>
        </header>
        <div className="spread paper mt-1 lg:mt-0">
          <div aria-hidden="true" className="gutter hidden lg:block" />
          <PageCorners />
          <main id="pagina" tabIndex={-1}
            className="relative z-[2] min-h-[calc(100dvh-5.5rem)] px-6 pt-20 pb-14 outline-none sm:px-14 lg:min-h-[calc(100dvh-3.5rem)] lg:px-24 lg:pb-16 [perspective:2400px]">
            <Suspense><PageMarks /></Suspense>
            <div id="conteudo">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
