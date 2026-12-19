"use client";

import { useId, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { ImagesInput } from "@/components/media/images-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { achieveDream, createMemoryFromDream } from "@/lib/dreams/actions";
import type { Dream } from "@/lib/dreams/queries";
import { achieveFormSchema, type AchieveFormInput } from "@/lib/dreams/schemas";
import { uploadAll } from "@/lib/media/upload";
import { attachMedia } from "@/lib/memories/actions";

const MAX_PHOTOS = 12;

/** Marca o sonho como realizado e, se quiserem, já o guarda em Nossa história, com fotos. */
export function AchieveForm({ dream, coupleId, today, onDone }: { dream: Dream; coupleId: string; today: string; onDone: () => void }) {
  const id = useId();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  const { register, handleSubmit, control, formState: { errors } } = useForm<AchieveFormInput>({
    resolver: zodResolver(achieveFormSchema),
    defaultValues: { achievedOn: today, report: dream.report ?? "", asMemory: !dream.memoryId },
  });
  const asMemory = useWatch({ control, name: "asMemory" });

  const onSubmit = handleSubmit(async (values) => {
    setFailure(undefined);
    setBusy(true);
    try {
      const done = await achieveDream(dream.id, { achievedOn: values.achievedOn, report: values.report });
      if (!done.ok) return setFailure(done.message);
      if (values.asMemory) {
        const memory = await createMemoryFromDream(dream.id);
        if (!memory.ok) {
          toast.warning(`O sonho foi marcado, mas a memória não foi criada. ${memory.message}`, { duration: 10000 });
        } else if (files.length) {
          const { uploaded, failures } = await uploadAll(files, coupleId, "memories", memory.data!);
          for (const { message } of failures) toast.error(message, { duration: 10000 });
          const attached = uploaded.length ? await attachMedia(memory.data!, uploaded) : { ok: true };
          if (failures.length || !attached.ok) toast.warning("A memória foi criada, mas nem todas as fotos entraram. Edite a memória para tentar de novo.", { duration: 10000 });
        }
      }
      onDone();
    } catch {
      setFailure("A conexão caiu. Confira o sonho antes de tentar de novo.");
    } finally {
      setBusy(false);
    }
  });

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="grid gap-5">
      <Field id={`${id}-dia`} label="Quando aconteceu" error={errors.achievedOn?.message}>
        {(p) => <Input type="date" max={today} {...p} {...register("achievedOn")} />}
      </Field>
      <Field id={`${id}-texto`} label="Como foi (opcional)" error={errors.report?.message}>
        {(p) => <Textarea {...p} {...register("report")} />}
      </Field>
      {dream.memoryId ? (
        <p className="text-sm leading-relaxed">Este sonho já tem uma memória em Nossa história.</p>
      ) : (
        <>
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" className="size-5 shrink-0 accent-bordeaux" {...register("asMemory")} />
            Guardar também como memória em Nossa história
          </label>
          {asMemory && <ImagesInput files={files} onFiles={setFiles} max={MAX_PHOTOS} disabled={busy} label="Fotos do dia (opcional)" />}
        </>
      )}
      {failure && <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">{failure}</p>}
      <div><Button type="submit" size="lg" disabled={busy}>{busy ? "Salvando…" : "Marcar como realizado"}</Button></div>
    </form>
  );
}
