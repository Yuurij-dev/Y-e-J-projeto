"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { ImagesInput } from "@/components/media/images-input";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { attachCapsulePhotos, createCapsule } from "@/lib/capsules/actions";
import { capsuleSchema, MAX_CAPSULE_PHOTOS, type CapsuleInput } from "@/lib/capsules/schemas";
import { uploadAll } from "@/lib/media/upload";

type Props = { coupleId: string; tomorrow: string };

export function CapsuleForm(props: Props) {
  const { bfcacheId } = useRouter();
  return <CapsuleFields key={bfcacheId} {...props} />;
}

function CapsuleFields({ coupleId, tomorrow }: Props) {
  const id = useId();
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  const { register, handleSubmit, formState: { errors } } = useForm<CapsuleInput>({
    resolver: zodResolver(capsuleSchema),
    defaultValues: { title: "", content: "", expectations: "", personalMessage: "", openOn: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFailure(undefined);
    setBusy(true);
    try {
      const created = await createCapsule(values);
      if (!created.ok) return setFailure(created.message);
      const capsuleId = created.data!;
      let incomplete = false;
      if (files.length) {
        const { uploaded, failures } = await uploadAll(files, coupleId, "capsules", capsuleId);
        for (const { message } of failures) toast.error(message, { duration: 10000 });
        incomplete = failures.length > 0;
        if (uploaded.length) {
          const attached = await attachCapsulePhotos(capsuleId, uploaded.map((u) => u.path));
          if (!attached.ok) { toast.error(attached.message); incomplete = true; }
        }
      }
      if (incomplete) toast.warning("A cápsula foi selada, mas nem todas as fotos entraram.", { duration: 10000 });
      else toast.success("Cápsula selada.");
      router.replace(`/cartas/capsulas/${capsuleId}`);
    } catch {
      setFailure("A conexão caiu. Confira em Cápsulas do tempo se ela foi selada antes de tentar de novo.");
    } finally {
      setBusy(false);
    }
  });

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="grid max-w-2xl gap-6">
      <Field id={`${id}-titulo`} label="Nome da cápsula" error={errors.title?.message}>
        {(p) => <Input {...p} {...register("title")} className="h-13 font-phrase text-2xl" />}
      </Field>
      <Field id={`${id}-dia`} label="Ela abre em" error={errors.openOn?.message} hint="No dia escolhido, a partir da meia-noite.">
        {(p) => <Input type="date" min={tomorrow} {...p} {...register("openOn")} />}
      </Field>
      <Field id={`${id}-texto`} label="O que estamos guardando" error={errors.content?.message}>
        {(p) => <Textarea className="min-h-40" {...p} {...register("content")} />}
      </Field>
      <Field id={`${id}-espera`} label="O que esperamos do futuro (opcional)" error={errors.expectations?.message}>
        {(p) => <Textarea className="min-h-28" {...p} {...register("expectations")} />}
      </Field>
      <Field id={`${id}-recado`} label="Uma mensagem para quem abrir (opcional)" error={errors.personalMessage?.message}>
        {(p) => <Textarea className="min-h-28" {...p} {...register("personalMessage")} />}
      </Field>
      <ImagesInput files={files} onFiles={setFiles} max={MAX_CAPSULE_PHOTOS} disabled={busy} />
      <div className="grid gap-2 border-l-2 border-bordeaux pl-4">
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="size-5 shrink-0 accent-bordeaux" aria-describedby={`${id}-aviso`} {...register("understood")} />
          Entendo que ninguém, nem eu, poderá ler ou mudar isso antes da data.
        </label>
        <p id={`${id}-aviso`} className={`text-sm ${errors.understood ? "text-destructive" : ""}`}>
          {errors.understood?.message ?? "Antes da data, só dá para desfazer a cápsula inteira."}
        </p>
      </div>
      {failure && <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">{failure}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={busy}>{busy ? "Selando…" : "Selar cápsula"}</Button>
        <ButtonLink href="/cartas?aba=capsulas" variant="ghost" size="lg">Cancelar</ButtonLink>
      </div>
    </form>
  );
}
