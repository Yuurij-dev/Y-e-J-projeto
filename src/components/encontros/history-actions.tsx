"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ActionForm } from "@/components/form/action-form";
import { ConfirmDelete } from "@/components/form/confirm-delete";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { createMemoryFromDate, deleteDate, finishDate } from "@/lib/encontros/actions";
import type { HistoryEntry } from "@/lib/encontros/queries";

export function HistoryActions({ entry, today }: { entry: HistoryEntry; today: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const remember = () => startTransition(async () => {
    const result = await createMemoryFromDate(entry.id);
    if (!result.ok || !result.data) return void toast.error(result.ok ? "Não foi possível criar a memória." : result.message);
    router.push(`/historia/${result.data}/editar`);
  });

  if (entry.status === "done") {
    return entry.memoryId
      ? <Link href={`/historia/${entry.memoryId}`} className="inline-flex min-h-11 items-center px-2 underline underline-offset-4">Ver a memória</Link>
      : <Button variant="outline" disabled={pending} onClick={remember}>{pending ? "Criando…" : "Guardar como memória"}</Button>;
  }
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="outline" />}>Já fizemos</DialogTrigger>
        <DialogContent className="paper max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 text-base sm:max-w-lg sm:p-8">
          <DialogTitle className="pr-8 font-title text-2xl leading-snug break-words text-wine">{entry.title}</DialogTitle>
          <ActionForm schema="finishSchema" success="toast" submit="Registrar encontro" pending="Salvando…"
            action={finishDate.bind(null, entry.id)} onDone={() => setOpen(false)}
            fields={[
              { name: "doneOn", label: "Quando foi", type: "date", defaultValue: entry.plannedFor && entry.plannedFor <= today ? entry.plannedFor : today },
              { name: "notes", label: "Como foi (opcional)", type: "textarea" },
            ]} />
        </DialogContent>
      </Dialog>
      <ConfirmDelete action={deleteDate.bind(null, entry.id)} title="Desistir deste encontro?"
        description="Ele sai da lista de planejados e do calendário." trigger="Desistir" confirm="Remover encontro" />
    </>
  );
}
