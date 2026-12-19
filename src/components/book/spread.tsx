import type { ReactNode } from "react";
import { Divider } from "@/components/ornaments";
import { book } from "@/config/book";

/** Livro aberto: ilustração na página esquerda, ação na direita.
 *  No celular sobra só a página da ação. */
export function Spread({
  illustration, phrase = book.writing, title, intro, children,
}: { illustration: ReactNode; phrase?: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-3 py-6 sm:p-8">
      <div className="leather w-full max-w-md p-2 shadow-2xl shadow-black/60 lg:max-w-5xl lg:p-3">
        <div className="paper grid lg:min-h-[38rem] lg:grid-cols-2">
          <div className="relative hidden flex-col items-center justify-center gap-6 bg-linear-to-r from-transparent from-80% to-ink/35 p-12 text-center lg:flex">
            <div className="frame-ink pointer-events-none absolute inset-6" aria-hidden="true" />
            <div className="w-72 text-bordeaux [--book-fill:#f5ebdd]">{illustration}</div>
            <p className="max-w-72 font-phrase text-3xl leading-snug text-balance italic">{phrase}</p>
            <p className="font-script text-3xl text-bordeaux">{book.couple}</p>
          </div>
          <div className="flex flex-col justify-center bg-linear-to-l from-transparent from-90% lg:to-ink/25 px-6 py-10 sm:px-12">
            <h1 className="font-title text-2xl text-balance text-wine sm:text-3xl">{title}</h1>
            {intro && <div className="mt-3 leading-relaxed">{intro}</div>}
            <Divider className="my-5 w-44" />
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
