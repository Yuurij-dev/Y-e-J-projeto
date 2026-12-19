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
import { eventCategories } from "@/config/labels";
import { saveEvent } from "@/lib/calendar/actions";
import type { CustomEvent } from "@/lib/calendar/queries";
import { eventSchema, type EventInput } from "@/lib/calendar/schemas";

const reminders = { "": "Sem lembrete", "0": "No próprio dia", "1": "1 dia antes", "3": "3 dias antes", "7": "1 semana antes", "14": "2 semanas antes", "30": "1 mês antes" };

export function EventDialog({ event, defaultDate }: { event?: CustomEvent; defaultDate?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size={event ? "default" : "lg"} variant={event ? "ghost" : "default"} />}>
        {event ? "Editar" : "Nova data"}
      </DialogTrigger>
      <DialogContent className="paper max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 text-base sm:max-w-xl sm:p-8">
        <DialogTitle className="font-title text-2xl text-wine">{event ? "Editar data" : "Uma data para lembrar"}</DialogTitle>
        <EventForm event={event} defaultDate={defaultDate} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function EventForm({ event, defaultDate, onDone }: { event?: CustomEvent; defaultDate?: string; onDone: () => void }) {
  const id = useId();
  const [failure, setFailure] = useState<string>();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<EventInput>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: event?.title ?? "", description: event?.description ?? "", eventDate: event?.date ?? defaultDate ?? "",
      endDate: event?.endDate ?? "", category: event?.category ?? "event", repeatsYearly: event?.yearly ?? false,
      remindDaysBefore: (event?.remind != null ? String(event.remind) : "") as EventInput["remindDaysBefore"],
    },
  });
  const onSubmit = handleSubmit(async (values) => {
    setFailure(undefined);
    try {
      const saved = await saveEvent(event?.id ?? null, values);
      if (!saved.ok) return setFailure(saved.message);
      toast.success("Data salva.");
      onDone();
    } catch {
      setFailure("A conexão caiu. Tente de novo.");
    }
  });
  return (
    <form method="post" onSubmit={onSubmit} noValidate className="grid gap-5">
      <Field id={`${id}-titulo`} label="Nome da data" error={errors.title?.message}>
        {(p) => <Input {...p} {...register("title")} />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${id}-dia`} label="Dia" error={errors.eventDate?.message}>
          {(p) => <Input type="date" {...p} {...register("eventDate")} />}
        </Field>
        <Field id={`${id}-fim`} label="Até (opcional)" error={errors.endDate?.message} hint="Para viagens e dias seguidos.">
          {(p) => <Input type="date" {...p} {...register("endDate")} />}
        </Field>
        <Field id={`${id}-categoria`} label="Tipo">
          {(p) => <NativeSelect options={eventCategories} {...p} {...register("category")} />}
        </Field>
        <Field id={`${id}-lembrete`} label="Lembrete (opcional)">
          {(p) => <NativeSelect options={reminders} {...p} {...register("remindDaysBefore")} />}
        </Field>
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" className="size-5 accent-bordeaux" {...register("repeatsYearly")} />
        Repetir todo ano
      </label>
      <Field id={`${id}-texto`} label="Detalhes (opcional)" error={errors.description?.message}>
        {(p) => <Textarea {...p} {...register("description")} />}
      </Field>
      {failure && <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">{failure}</p>}
      <div><Button type="submit" size="lg" disabled={isSubmitting}>{isSubmitting ? "Salvando…" : "Salvar data"}</Button></div>
    </form>
  );
}
