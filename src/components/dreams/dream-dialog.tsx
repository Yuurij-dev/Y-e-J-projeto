"use client";

import { useId, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field, NativeSelect } from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { dreamCategories, dreamPriorities } from "@/config/labels";
import { saveDream, setDreamImage } from "@/lib/dreams/actions";
import type { Dream } from "@/lib/dreams/queries";
import { dreamSchema, type DreamInput } from "@/lib/dreams/schemas";
import { checkFile, IMAGE_ACCEPT, MediaError, uploadMedia } from "@/lib/media/upload";

export function DreamDialog({ coupleId, dream }: { coupleId: string; dream?: Dream }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size={dream ? "default" : "lg"} variant={dream ? "ghost" : "default"} />}>
        {dream ? "Editar" : "Escrever sonho"}
      </DialogTrigger>
      <DialogContent className="paper max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 text-base sm:max-w-xl sm:p-8">
        <DialogTitle className="font-title text-2xl text-wine">{dream ? "Editar sonho" : "Um sonho para nós"}</DialogTitle>
        <DreamForm coupleId={coupleId} dream={dream} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function DreamForm({ coupleId, dream, onDone }: { coupleId: string; dream?: Dream; onDone: () => void }) {
  const id = useId();
  // Guardado para que uma nova tentativa não crie o mesmo sonho duas vezes.
  const [savedId, setSavedId] = useState(dream?.id ?? null);
  const [file, setFile] = useState<File>();
  const [removeImage, setRemoveImage] = useState(false);
  const [failure, setFailure] = useState<string>();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<DreamInput>({
    resolver: zodResolver(dreamSchema),
    defaultValues: {
      title: dream?.title ?? "", description: dream?.description ?? "", category: dream?.category ?? "other",
      priority: dream?.priority ? (String(dream.priority) as DreamInput["priority"]) : "",
      estimatedCost: dream?.cost != null ? dream.cost.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "",
    },
  });
  const onSubmit = handleSubmit(async (values) => {
    setFailure(undefined);
    try {
      const saved = await saveDream(savedId, values);
      if (!saved.ok) return setFailure(saved.message);
      const dreamId = saved.data!;
      setSavedId(dreamId);
      if (file || removeImage) {
        const path = file ? (await uploadMedia(file, coupleId, "dreams", dreamId)).path : null;
        const linked = await setDreamImage(dreamId, path);
        if (!linked.ok) return setFailure(linked.message);
      }
      toast.success("Sonho salvo.");
      onDone();
    } catch (error) {
      setFailure(error instanceof MediaError ? `O texto foi salvo, mas a imagem não. ${error.message}` : "A conexão caiu. Tente de novo.");
    }
  });

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="grid gap-5">
      <Field id={`${id}-titulo`} label="O que vocês querem viver" error={errors.title?.message}>
        {(p) => <Input {...p} {...register("title")} />}
      </Field>
      <Field id={`${id}-texto`} label="Detalhes (opcional)" error={errors.description?.message}>
        {(p) => <Textarea {...p} {...register("description")} />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${id}-categoria`} label="Categoria">
          {(p) => <NativeSelect options={dreamCategories} {...p} {...register("category")} />}
        </Field>
        <Field id={`${id}-prioridade`} label="Quando (opcional)">
          {(p) => <NativeSelect options={{ "": "Sem pressa", ...dreamPriorities }} {...p} {...register("priority")} />}
        </Field>
        <Field id={`${id}-custo`} label="Custo estimado em R$ (opcional)" error={errors.estimatedCost?.message}>
          {(p) => <Input inputMode="decimal" placeholder="1.500,00" {...p} {...register("estimatedCost")} />}
        </Field>
        <Field id={`${id}-imagem`} label={dream?.image ? "Trocar imagem" : "Imagem (opcional)"}>
          {(p) => (
            <Input type="file" accept={IMAGE_ACCEPT} className="py-2 text-sm" {...p} onChange={(e) => {
              const chosen = e.target.files?.[0];
              const problem = chosen && (chosen.type.startsWith("image/") ? checkFile(chosen) : "Escolha uma imagem.");
              if (problem) { toast.error(problem); e.target.value = ""; }
              setFile(problem ? undefined : chosen);
            }} />
          )}
        </Field>
      </div>
      {dream?.image && !file && (
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="size-5 accent-bordeaux" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} />
          Retirar a imagem atual
        </label>
      )}
      {failure && <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">{failure}</p>}
      <div><Button type="submit" size="lg" disabled={isSubmitting}>{isSubmitting ? "Salvando…" : "Salvar sonho"}</Button></div>
    </form>
  );
}
