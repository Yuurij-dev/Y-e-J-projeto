"use client";

import { useId, useState, useTransition, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ActionResult } from "@/lib/action-result";
import * as schemas from "@/lib/auth/schemas";

type SchemaName = keyof typeof schemas;
type Values = Record<string, string>;

export type FieldSpec = {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "date";
  autoComplete?: string;
  hint?: string;
  defaultValue?: string;
};

/** Formulário curto: valida no navegador com o mesmo esquema que a ação usa no servidor. */
export function ActionForm({
  schema, action, fields, submit, pending: pendingLabel, success = "replace", children,
}: {
  schema: SchemaName;
  action: (input: unknown) => Promise<ActionResult>;
  fields: FieldSpec[];
  submit: string;
  pending: string;
  /** `replace`: a mensagem substitui o formulário. `toast`: o formulário continua. */
  success?: "replace" | "toast";
  children?: ReactNode;
}) {
  const id = useId();
  const [pending, startTransition] = useTransition();
  const [failure, setFailure] = useState<string>();
  const [done, setDone] = useState<string>();
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schemas[schema] as never) as unknown as Resolver<Values>,
    defaultValues: Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? ""])),
  });

  const onSubmit = handleSubmit((values) => {
    setFailure(undefined);
    startTransition(async () => {
      const result = await action(values);
      // Um redirect() na ação navega sem devolver resultado.
      if (!result) return;
      if (!result.ok) setFailure(result.message);
      else if (success === "toast") toast.success(result.message ?? "Salvo.");
      else setDone(result.message);
    });
  });

  if (done) {
    return <p role="status" className="border-l-2 border-bordeaux pl-4 leading-relaxed">{done}</p>;
  }

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="grid gap-5">
      {fields.map(({ name, label, type = "text", autoComplete, hint }) => {
        const error = errors[name]?.message;
        const describedBy = error ? `${id}-${name}-erro` : hint ? `${id}-${name}-dica` : undefined;
        return (
          <div key={name} className="grid gap-2">
            <Label htmlFor={`${id}-${name}`}>{label}</Label>
            <Input id={`${id}-${name}`} type={type} autoComplete={autoComplete}
              aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...register(name)} />
            {error ? (
              <p id={`${id}-${name}-erro`} className="text-sm text-destructive">{error}</p>
            ) : hint ? (
              <p id={`${id}-${name}-dica`} className="text-sm">{hint}</p>
            ) : null}
          </div>
        );
      })}
      {failure && <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">{failure}</p>}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" size="lg" disabled={pending}>{pending ? pendingLabel : submit}</Button>
        {children}
      </div>
    </form>
  );
}
