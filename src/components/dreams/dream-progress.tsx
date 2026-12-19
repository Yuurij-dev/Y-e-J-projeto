"use client";

import { createContext, use, useCallback, useLayoutEffect, useState, useTransition, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { ActionForm } from "@/components/form/action-form";
import { Divider, WaxSeal } from "@/components/ornaments";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { achieveDream, moveDream } from "@/lib/dreams/actions";
import type { Dream } from "@/lib/dreams/queries";

const Celebrate = createContext<(title: string) => void>(() => {});

/** Fica acima da lista: o sonho muda de seção ao ser realizado, a celebração não pode sumir com ele. */
export function CelebrationProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState<string | null>(null);
  const still = useReducedMotion();
  const celebrate = useCallback((next: string) => setTitle(next), []);
  useLayoutEffect(() => () => setTitle(null), []);
  return (
    <Celebrate value={celebrate}>
      {children}
      <Dialog open={title !== null} onOpenChange={(open) => { if (!open) setTitle(null); }}>
        <DialogContent showCloseButton={false} className="paper justify-items-center gap-4 overflow-hidden px-6 py-12 text-center text-base sm:max-w-lg">
          <div aria-hidden="true" className="frame-ink pointer-events-none absolute inset-3" />
          <div className="relative grid size-28 place-items-center">
            {!still && Array.from({ length: 12 }, (_, i) => {
              const angle = (i / 12) * Math.PI * 2;
              const reach = i % 2 ? 130 : 95;
              return (
                <motion.svg key={i} aria-hidden="true" viewBox="-10 -10 20 20" className="absolute size-5 text-gold-ink"
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                  animate={{ opacity: [0, 1, 0], x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, scale: [0, 1.2, 0.5], rotate: 90 }}
                  transition={{ duration: 1.5, delay: 0.42, ease: "easeOut" }}>
                  <path fill="currentColor" d="M0-10C1-3 3-1 10 0C3 1 1 3 0 10C-1 3-3 1-10 0C-3-1-1-3 0-10Z" />
                </motion.svg>
              );
            })}
            <motion.div initial={still ? false : { scale: 2.6, opacity: 0, rotate: -18 }} animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.45, ease: [0.5, 0, 0.9, 0.4] }}>
              <WaxSeal className="size-28 drop-shadow-lg" />
            </motion.div>
          </div>
          <DialogTitle className="font-title text-2xl leading-snug text-wine">Mais uma página escrita</DialogTitle>
          <p className="max-w-sm font-phrase text-2xl leading-snug break-words italic">{title}</p>
          <Divider className="w-44" />
          <Button size="lg" className="relative" onClick={() => setTitle(null)}>Continuar a história</Button>
        </DialogContent>
      </Dialog>
    </Celebrate>
  );
}

/** Abre a celebração do livro (a mesma dos sonhos realizados). */
export const useCelebrate = () => use(Celebrate);

export function DreamProgress({ dream, today }: { dream: Dream; today: string }) {
  const celebrate = use(Celebrate);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const move = (status: "wish" | "planning") => startTransition(async () => {
    const result = await moveDream(dream.id, status);
    if (!result.ok) toast.error(result.message);
  });

  if (dream.status === "done") {
    return <Button variant="ghost" disabled={pending} onClick={() => move("planning")}>Voltar a planejar</Button>;
  }
  return (
    <>
      {dream.status === "wish"
        ? <Button variant="outline" disabled={pending} onClick={() => move("planning")}>Começar a planejar</Button>
        : <Button variant="ghost" disabled={pending} onClick={() => move("wish")}>Voltar para desejos</Button>}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant={dream.status === "planning" ? "default" : "ghost"} />}>Realizamos!</DialogTrigger>
        <DialogContent className="paper max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 text-base sm:max-w-lg sm:p-8">
          <DialogTitle className="pr-8 font-title text-2xl leading-snug break-words text-wine">{dream.title}</DialogTitle>
          <ActionForm schema="achieveSchema" action={achieveDream.bind(null, dream.id)} success="toast"
            submit="Marcar como realizado" pending="Salvando…" onDone={() => { setOpen(false); celebrate(dream.title); }}
            fields={[
              { name: "achievedOn", label: "Quando aconteceu", type: "date", defaultValue: today },
              { name: "report", label: "Como foi (opcional)", type: "textarea", defaultValue: dream.report ?? "" },
            ]} />
        </DialogContent>
      </Dialog>
    </>
  );
}
