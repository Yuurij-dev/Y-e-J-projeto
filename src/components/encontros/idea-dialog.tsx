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
import { dateBudgets, dateCategories, dateDurations, dateSettings } from "@/config/labels";
import { saveIdea } from "@/lib/encontros/actions";
import { ideaSchema, type IdeaInput } from "@/lib/encontros/schemas";
import type { DateIdea } from "@/lib/encontros/types";

export function IdeaDialog({ idea }: { idea?: DateIdea }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size={idea ? "default" : "lg"} variant={idea ? "ghost" : "outline"} />}>
        {idea ? "Editar" : "Escrever uma ideia"}
      </DialogTrigger>
      <DialogContent className="paper max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 text-base sm:max-w-xl sm:p-8">
        <DialogTitle className="font-title text-2xl text-wine">{idea ? "Editar ideia" : "Uma ideia de encontro"}</DialogTitle>
        <IdeaForm idea={idea} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function IdeaForm({ idea, onDone }: { idea?: DateIdea; onDone: () => void }) {
  const id = useId();
  const [failure, setFailure] = useState<string>();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<IdeaInput>({
    resolver: zodResolver(ideaSchema),
    defaultValues: {
      title: idea?.title ?? "", description: idea?.description ?? "", category: idea?.category ?? "surprise",
      budget: idea?.budget ?? "low", setting: idea?.setting ?? "out", duration: idea?.duration ?? "medium",
    },
  });
  const onSubmit = handleSubmit(async (values) => {
    setFailure(undefined);
    try {
      const saved = await saveIdea(idea?.id ?? null, values);
      if (!saved.ok) return setFailure(saved.message);
      toast.success("Ideia salva.");
      onDone();
    } catch {
      setFailure("A conexão caiu. Tente de novo.");
    }
  });
  return (
    <form method="post" onSubmit={onSubmit} noValidate className="grid gap-5">
      <Field id={`${id}-titulo`} label="O que fazer" error={errors.title?.message}>
        {(p) => <Input {...p} {...register("title")} />}
      </Field>
      <Field id={`${id}-texto`} label="Detalhes (opcional)" error={errors.description?.message}>
        {(p) => <Textarea {...p} {...register("description")} />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${id}-tipo`} label="Tipo">{(p) => <NativeSelect options={dateCategories} {...p} {...register("category")} />}</Field>
        <Field id={`${id}-gasto`} label="Quanto gastar">{(p) => <NativeSelect options={dateBudgets} {...p} {...register("budget")} />}</Field>
        <Field id={`${id}-onde`} label="Onde">{(p) => <NativeSelect options={dateSettings} {...p} {...register("setting")} />}</Field>
        <Field id={`${id}-tempo`} label="Quanto tempo">{(p) => <NativeSelect options={dateDurations} {...p} {...register("duration")} />}</Field>
      </div>
      {failure && <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">{failure}</p>}
      <div><Button type="submit" size="lg" disabled={isSubmitting}>{isSubmitting ? "Salvando…" : "Salvar ideia"}</Button></div>
    </form>
  );
}
