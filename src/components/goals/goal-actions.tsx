"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ActionForm } from "@/components/form/action-form";
import { useCelebrate } from "@/components/dreams/dream-progress";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { addGoalUpdate, setGoalPaused } from "@/lib/goals/actions";
import type { Goal } from "@/lib/goals/queries";

/** Registrar o quanto já andaram e pausar ou retomar a meta. */
export function GoalActions({ goal }: { goal: Goal }) {
  const celebrate = useCelebrate();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const pause = (paused: boolean) => startTransition(async () => {
    const result = await setGoalPaused(goal.id, paused);
    if (!result.ok) toast.error(result.message);
  });
  if (goal.status === "completed") return null;
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant={goal.status === "paused" ? "ghost" : "outline"} />}>Registrar progresso</DialogTrigger>
        <DialogContent className="paper max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 text-base sm:max-w-lg sm:p-8">
          <DialogTitle className="pr-8 font-title text-2xl leading-snug break-words text-wine">{goal.name}</DialogTitle>
          <ActionForm schema="goalUpdateSchema" success="toast" submit="Salvar progresso" pending="Salvando…"
            action={async (input) => {
              const result = await addGoalUpdate(goal.id, input);
              if (result.ok && result.data?.completed) queueMicrotask(() => celebrate(goal.name));
              return result;
            }}
            onDone={() => setOpen(false)}
            fields={[
              { name: "progress", label: "Quanto já foi feito (de 0 a 100%)", defaultValue: String(goal.progress), hint: "Ao chegar em 100, a meta é concluída." },
              { name: "note", label: "O que mudou (opcional)", type: "textarea" },
            ]} />
        </DialogContent>
      </Dialog>
      <Button variant="ghost" disabled={pending} onClick={() => pause(goal.status !== "paused")}>
        {goal.status === "paused" ? "Retomar" : "Pausar"}
      </Button>
    </>
  );
}
