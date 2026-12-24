"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { chapters } from "@/config/book";

/** Dentro da página do livro: a página vira a cada navegação (sem remontar o conteúdo) e um marcador mostra o capítulo.
 *  Fica à parte para que só ele dependa do endereço atual. */
export function PageMarks() {
  const pathname = usePathname();
  const first = useRef(true);
  const chapter = chapters.find((c) => c.href && pathname.startsWith(c.href));

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = document.getElementById("pagina");
    if (!el) return;
    el.classList.remove("page-turn");
    void el.offsetWidth; // reinicia a animação
    el.classList.add("page-turn");
  }, [pathname]);

  return chapter ? (
    <span aria-hidden="true" className="bookmark">{chapter.numeral}</span>
  ) : null;
}
