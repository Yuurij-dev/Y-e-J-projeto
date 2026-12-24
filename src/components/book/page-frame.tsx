"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { chapters } from "@/config/book";

/** Dentro da página do livro: a folha vira na lombada a cada navegação (sem remontar o conteúdo)
 *  e um marcador mostra o capítulo. Fica à parte para que só ele dependa do endereço atual. */
export function PageMarks() {
  const pathname = usePathname();
  const first = useRef(true);
  const [turns, setTurns] = useState(0);
  const chapter = chapters.find((c) => c.href && pathname.startsWith(c.href));

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setTurns((n) => n + 1);
    const el = document.getElementById("conteudo");
    if (!el) return;
    el.classList.remove("page-turn");
    void el.offsetWidth; // reinicia a animação
    el.classList.add("page-turn");
  }, [pathname]);

  return (
    <>
      {turns > 0 && <span key={turns} aria-hidden="true" className="page-leaf" />}
      {chapter && <span aria-hidden="true" className="bookmark">{chapter.numeral}</span>}
    </>
  );
}
