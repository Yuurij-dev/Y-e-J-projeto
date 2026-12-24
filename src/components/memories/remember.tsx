"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatLongDate } from "@/lib/dates";
import { remember, type Remembered } from "@/lib/memories/actions";
import { cn } from "@/lib/utils";

/** Botão "Relembrar": abre uma memória sorteada entre as que já foram escritas. */
export function RememberButton({ className, size = "lg", variant = "outline" }: { className?: string; size?: "lg" | "default"; variant?: "outline" | "default" }) {
  const [open, setOpen] = useState(false);
  const [memory, setMemory] = useState<Remembered | null>(null);
  const [empty, setEmpty] = useState(false);
  const [round, setRound] = useState(0);
  const [pending, startTransition] = useTransition();
  const calm = useReducedMotion();

  const draw = () => startTransition(async () => {
    const result = await remember(memory?.id);
    if (!result.ok) return;
    setEmpty(!result.data);
    setMemory(result.data ?? null);
    setRound((n) => n + 1);
    setOpen(true);
  });

  return (
    <>
      <Button type="button" variant={variant} size={size} className={className} onClick={draw} disabled={pending}>
        <SparklesIcon aria-hidden="true" /> {pending ? "Procurando…" : "Relembrar"}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="paper max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-6 text-base sm:max-w-md sm:p-8">
          {empty || !memory ? (
            <>
              <DialogTitle className="font-title text-2xl text-wine">Ainda não há o que relembrar</DialogTitle>
              <DialogDescription className="text-base leading-relaxed text-ink">Escrevam a primeira memória e ela poderá ser sorteada aqui.</DialogDescription>
            </>
          ) : (
            <motion.div key={round} className="grid gap-4 text-center"
              initial={calm ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: "easeOut" }}>
              {memory.photo && (
                <motion.span className={cn("mx-auto block w-3/4 rotate-[-2deg] bg-[#fbf6ec] p-2 pb-3 shadow-lg shadow-ink/40")}
                  initial={calm ? false : { opacity: 0, filter: "blur(10px) sepia(1)", rotate: -6 }}
                  animate={{ opacity: 1, filter: "blur(0px) sepia(0)", rotate: -2 }} transition={{ duration: 1.4, ease: "easeOut" }}>
                  {memory.photo.type === "video" ? (
                    <video src={`${memory.photo.url}#t=0.1`} preload="metadata" muted playsInline className="block aspect-square w-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={memory.photo.url} alt="" className="block aspect-square w-full object-cover" />
                  )}
                </motion.span>
              )}
              <p className="font-phrase text-xl italic">{formatLongDate(memory.date)}{memory.location && `, ${memory.location}`}</p>
              <DialogTitle className="font-title text-2xl leading-snug break-words text-wine">{memory.title}</DialogTitle>
              {memory.description && <DialogDescription className="text-base leading-relaxed whitespace-pre-line text-ink">{memory.description}</DialogDescription>}
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <Button render={<Link href={`/historia/${memory.id}`} onClick={() => setOpen(false)} />} size="lg">Abrir a memória</Button>
                <Button type="button" variant="outline" size="lg" onClick={draw} disabled={pending}>Outra memória</Button>
              </div>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
