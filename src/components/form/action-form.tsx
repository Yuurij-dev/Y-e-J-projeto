"use client";

import { useId, useState, useTransition, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/action-result";
import * as auth from "@/lib/auth/schemas";
import { achieveSchema } from "@/lib/dreams/schemas";
import { finishSchema, planSchema } from "@/lib/encontros/schemas";
import { goalUpdateSchema } from "@/lib/goals/schemas";
import { quoteSchema } from "@/lib/quotes/schemas";
import { Field } from "./field";

// Páginas do servidor não podem passar esquemas como propriedade; passam o nome.
const schemas = { ...auth, achieveSchema, finishSchema, goalUpdateSchema, planSchema, quoteSchema };
type Values = Record<string, string>;

export type FieldSpec = {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "date" | "textarea";
  autoComplete?: string;
  hint?: string;
  defaultValue?: string;
};

/** Formulário curto: valida no navegador com o mesmo esquema que a ação usa no servidor. */
export function ActionForm({
  schema, action, fields, submit, pending: pendingLabel, success = "replace", onDone, username, children,
}: {
  schema: keyof typeof schemas;
  action: (input: unknown) => Promise<ActionResult<unknown>>;
  fields: FieldSpec[];
  submit: string;
  pending: string;
  /** `replace`: a mensagem substitui o formulário. `toast`: o formulário continua. */
  success?: "replace" | "toast";
  onDone?: () => void;
  /** De quem é a senha: permite ao gerenciador do navegador guardar as duas contas. */
  username?: string;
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
      if (!result.ok) return setFailure(result.message);
      if (success === "replace") setDone(result.message);
      else if (result.message) toast.success(result.message);
      onDone?.();
    });
  });

  if (done) {
    return <p role="status" className="border-l-2 border-bordeaux pl-4 leading-relaxed">{done}</p>;
  }

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="grid gap-5">
      {username && <input type="text" name="username" autoComplete="username" value={username} readOnly hidden />}
      {fields.map(({ name, label, type = "text", autoComplete, hint }) => (
        <Field key={name} id={`${id}-${name}`} label={label} hint={hint} error={errors[name]?.message}>
          {(props) => type === "textarea"
            ? <Textarea {...props} {...register(name)} />
            : <Input type={type} autoComplete={autoComplete} {...props} {...register(name)} />}
        </Field>
      ))}
      {failure && <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">{failure}</p>}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" size="lg" disabled={pending}>{pending ? pendingLabel : submit}</Button>
        {children}
      </div>
    </form>
  );
}
