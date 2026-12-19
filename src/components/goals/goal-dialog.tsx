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
import { goalCategories } from "@/config/labels";
import { saveGoal } from "@/lib/goals/actions";
import type { Goal } from "@/lib/goals/queries";
import { goalSchema, type GoalInput } from "@/lib/goals/schemas";

export function GoalDialog({ goal }: { goal?: Goal }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size={goal ? "default" : "lg"} variant={goal ? "ghost" : "default"} />}>
        {goal ? "Editar" : "Nova meta"}
      </DialogTrigger>
      <DialogContent className="paper max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 text-base sm:max-w-xl sm:p-8">
        <DialogTitle className="font-title text-2xl text-wine">{goal ? "Editar meta" : "Uma meta para nós"}</DialogTitle>
        <GoalForm goal={goal} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function GoalForm({ goal, onDone }: { goal?: Goal; onDone: () => void }) {
  const id = useId();
  const [failure, setFailure] = useState<string>();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<GoalInput>({
    resolver: zodResolver(goalSchema),
    defaultValues: { name: goal?.name ?? "", description: goal?.description ?? "", category: goal?.category ?? "other", deadline: goal?.deadline ?? "" },
  });
  const onSubmit = handleSubmit(async (values) => {
    setFailure(undefined);
    try {
      const saved = await saveGoal(goal?.id ?? null, values);
      if (!saved.ok) return setFailure(saved.message);
      toast.success("Meta salva.");
      onDone();
    } catch {
      setFailure("A conexão caiu. Tente de novo.");
    }
  });
  return (
    <form method="post" onSubmit={onSubmit} noValidate className="grid gap-5">
      <Field id={`${id}-nome`} label="O que vocês querem conquistar" error={errors.name?.message}>
        {(p) => <Input {...p} {...register("name")} />}
      </Field>
      <Field id={`${id}-texto`} label="Detalhes (opcional)" error={errors.description?.message}>
        {(p) => <Textarea {...p} {...register("description")} />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${id}-categoria`} label="Categoria">
          {(p) => <NativeSelect options={goalCategories} {...p} {...register("category")} />}
        </Field>
        <Field id={`${id}-prazo`} label="Prazo (opcional)" error={errors.deadline?.message}>
          {(p) => <Input type="date" {...p} {...register("deadline")} />}
        </Field>
      </div>
      {failure && <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">{failure}</p>}
      <div><Button type="submit" size="lg" disabled={isSubmitting}>{isSubmitting ? "Salvando…" : "Salvar meta"}</Button></div>
    </form>
  );
}
