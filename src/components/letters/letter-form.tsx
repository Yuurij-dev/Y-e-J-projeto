"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { ImagesInput } from "@/components/media/images-input";
import { Print } from "@/components/media/print";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { attachLetterPhotos, saveLetter } from "@/lib/letters/actions";
import type { Letter } from "@/lib/letters/queries";
import { letterSchema, MAX_LETTER_PHOTOS, type LetterInput } from "@/lib/letters/schemas";
import { MediaError, uploadAll } from "@/lib/media/upload";

type Props = { coupleId: string; recipient: string; today: string; letter?: Letter };

/** O Next guarda páginas visitadas montadas; a chave dá um formulário limpo a cada visita nova. */
export function LetterForm(props: Props) {
  const { bfcacheId } = useRouter();
  return <LetterFields key={bfcacheId} {...props} />;
}

function LetterFields({ coupleId, recipient, today, letter }: Props) {
  const id = useId();
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();
  const { register, handleSubmit, formState: { errors } } = useForm<LetterInput>({
    resolver: zodResolver(letterSchema),
    defaultValues: { title: letter?.title ?? "", content: letter?.content ?? "", letterDate: letter?.date ?? today },
  });
  const current = letter?.photos.filter((p) => !removed.includes(p.path)) ?? [];

  const onSubmit = handleSubmit(async (values) => {
    setFailure(undefined);
    setBusy(true);
    try {
      const saved = await saveLetter(letter?.id ?? null, values);
      if (!saved.ok) return setFailure(saved.message);
      const letterId = saved.data!;
      if (files.length || removed.length) {
        const { uploaded, failures } = await uploadAll(files, coupleId, "letters", letterId);
        for (const { message } of failures) toast.error(message, { duration: 10000 });
        const attached = await attachLetterPhotos(letterId, uploaded.map((u) => u.path), removed);
        if (!attached.ok) toast.error(attached.message);
        if (failures.length || !attached.ok) toast.warning("A carta foi salva, mas nem todas as fotos entraram. Edite a carta para tentar de novo.", { duration: 10000 });
        else toast.success("Carta guardada.");
      } else toast.success("Carta guardada.");
      router.replace(`/cartas/${letterId}`);
    } catch (error) {
      setFailure(error instanceof MediaError ? error.message : "A conexão caiu. Confira em Nossas cartas se a carta foi salva antes de tentar de novo.");
    } finally {
      setBusy(false);
    }
  });

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="grid max-w-2xl gap-6">
      <p className="font-script text-3xl text-bordeaux">Para {recipient}</p>
      <Field id={`${id}-titulo`} label="Título" error={errors.title?.message}>
        {(p) => <Input {...p} {...register("title")} className="h-13 font-phrase text-2xl" />}
      </Field>
      <Field id={`${id}-data`} label="Data da carta" error={errors.letterDate?.message}>
        {(p) => <Input type="date" max={today} {...p} {...register("letterDate")} />}
      </Field>
      <Field id={`${id}-texto`} label="Sua carta" error={errors.content?.message}>
        {(p) => <Textarea className="min-h-72 font-phrase text-xl leading-relaxed" {...p} {...register("content")} />}
      </Field>
      {current.length > 0 && (
        <ul className="grid grid-cols-3 gap-3" aria-label="Fotos da carta">
          {current.map((p, i) => (
            <li key={p.path} className="grid gap-1">
              <Print square media={{ type: "image", thumb: p.thumb, width: null, height: null }} alt="" />
              <Button type="button" variant="ghost" size="sm" className="text-destructive" disabled={busy} onClick={() => setRemoved((r) => [...r, p.path])}>Remover {i + 1}</Button>
            </li>
          ))}
        </ul>
      )}
      <ImagesInput files={files} onFiles={setFiles} max={MAX_LETTER_PHOTOS} room={MAX_LETTER_PHOTOS - current.length} disabled={busy} />
      <p className="text-sm leading-relaxed">
        {letter ? "Enquanto não for lida, você pode editar a carta." : `Só você e ${recipient} poderão ler esta carta. Depois que ${recipient} abrir, ela não poderá mais ser editada.`}
      </p>
      {failure && <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">{failure}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={busy}>{busy ? "Guardando…" : letter ? "Salvar carta" : "Guardar carta"}</Button>
        <ButtonLink href={letter ? `/cartas/${letter.id}` : "/cartas"} variant="ghost" size="lg">Cancelar</ButtonLink>
      </div>
    </form>
  );
}
