"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Art } from "@/components/book/art";

/** Uma carta ainda não lida chega fechada: o envelope abre e a carta se desdobra. */
export function EnvelopeReveal({ locked, from, children }: { locked: boolean; from: string; children: ReactNode }) {
  const [phase, setPhase] = useState<"closed" | "opening" | "open">(locked ? "closed" : "open");
  const reduce = useReducedMotion();

  if (phase === "open") {
    return (
      <motion.div initial={locked && !reduce ? { opacity: 0, y: 30, scale: 0.97 } : false} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}>
        {children}
      </motion.div>
    );
  }
  const open = () => {
    if (reduce) { setPhase("open"); return; }
    setPhase("opening");
    setTimeout(() => setPhase("open"), 900);
  };
  return (
    <div className="grid justify-items-center gap-4 py-6 text-center">
      <button type="button" onClick={open} disabled={phase === "opening"} aria-label={`Abrir a carta de ${from}`}
        className="group relative w-64 max-w-full cursor-pointer rounded-sm focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-bordeaux sm:w-80">
        <AnimatePresence mode="wait">
          <motion.span key={phase} className="block" initial={{ opacity: 0, scale: 0.96 }} exit={{ opacity: 0, y: -10 }}
            animate={phase === "opening" ? { opacity: 1, scale: 1.06, rotate: -2 } : { opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.45 }}>
            <Art name={phase === "opening" ? "envelopeAberto" : "envelopeFechado"} className="w-full drop-shadow-xl transition-transform group-hover:-translate-y-1" />
          </motion.span>
        </AnimatePresence>
      </button>
      <p className="font-phrase text-2xl italic">Uma carta de {from}</p>
      <p className="text-sm">Toque no envelope para abrir.</p>
    </div>
  );
}
