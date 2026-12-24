import Link from "next/link";
import { Suspense } from "react";
import { ChaptersNav } from "@/components/book/chapters-nav";
import { PageMarks } from "@/components/book/page-frame";
import { WaxSeal } from "@/components/ornaments";
import { book } from "@/config/book";

export default function BookLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="lg:grid lg:grid-cols-[19rem_1fr]">
      <a href="#pagina" className="sr-only z-50 bg-gold px-4 py-3 text-night focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Pular para a página
      </a>
      <header className="flex items-center justify-between px-4 py-2 lg:sticky lg:top-0 lg:block lg:h-dvh lg:overflow-y-auto lg:px-8 lg:py-10">
        <Link href="/cantinho" className="flex items-center gap-3 font-title text-lg text-gold lg:mb-8 lg:flex-col lg:text-center lg:text-2xl">
          <WaxSeal className="size-10 lg:size-20" />{book.title}
        </Link>
        <div className="hidden lg:block"><Suspense><ChaptersNav /></Suspense></div>
        <div className="lg:hidden"><Suspense><ChaptersNav mobile /></Suspense></div>
      </header>
      <div className="px-2 pb-4 sm:px-4 lg:py-6 lg:pr-6 lg:pl-0">
        <main id="pagina" tabIndex={-1}
          className="paper paper-bound relative min-h-[calc(100dvh-5rem)] px-5 py-10 shadow-2xl shadow-black/50 outline-none sm:px-12 lg:min-h-[calc(100dvh-3rem)] lg:px-20 lg:py-16">
          <Suspense><PageMarks /></Suspense>
          {children}
        </main>
      </div>
    </div>
  );
}
