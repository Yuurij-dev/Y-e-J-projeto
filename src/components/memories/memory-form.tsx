"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field, NativeSelect } from "@/components/form/field";
import { MediaPicker } from "@/components/media/media-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { memoryCategories } from "@/config/labels";
import { uploadAll } from "@/lib/media/upload";
import { attachMedia, saveMemory } from "@/lib/memories/actions";
import type { Memory } from "@/lib/memories/queries";
import { memorySchema, type MemoryInput } from "@/lib/memories/schemas";

type Props = {
  coupleId: string; memory?: Memory; places: { id: string; name: string }[];
  /** Valores iniciais de uma memória nova, por exemplo ao vir da ficha de um lugar. */
  initial?: { placeId: string; locationName: string };
};

/** O Next guarda páginas visitadas montadas; a chave dá um formulário limpo a cada visita nova. */
export function MemoryForm(props: Props) {
  const { bfcacheId } = useRouter();
  return <MemoryFields key={bfcacheId} {...props} />;
}

function MemoryFields({ coupleId, memory, places, initial }: Props) {
  const id = useId();
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [progress, setProgress] = useState<string>();
  const [failure, setFailure] = useState<string>();
  const { register, handleSubmit, formState: { errors } } = useForm<MemoryInput>({
    resolver: zodResolver(memorySchema),
    defaultValues: {
      title: memory?.title ?? "", memoryDate: memory?.date ?? "", category: memory?.category ?? "other",
      placeId: memory?.placeId ?? initial?.placeId ?? "", locationName: memory?.location ?? initial?.locationName ?? "", description: memory?.description ?? "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFailure(undefined);
    setProgress("Salvando o texto…");
    try {
      const saved = await saveMemory(memory?.id ?? null, values, removed);
      if (!saved.ok) return setFailure(saved.message);
      const memoryId = saved.data!;
      let incomplete = false;
      if (files.length) {
        setProgress(`Enviando 1 de ${files.length}…`);
        const { uploaded, failures } = await uploadAll(files, coupleId, "memories", memoryId,
          (done) => setProgress(done < files.length ? `Enviando ${done + 1} de ${files.length}…` : "Finalizando…"));
        for (const { message } of failures) toast.error(message, { duration: 10000 });
        incomplete = failures.length > 0;
        if (uploaded.length) {
          const attached = await attachMedia(memoryId, uploaded);
          if (!attached.ok) { toast.error(attached.message); incomplete = true; }
        }
      }
      if (incomplete) toast.warning("O texto foi salvo, mas nem todos os arquivos entraram. Edite a memória para tentar de novo.", { duration: 10000 });
      else toast.success("Memória salva.");
      router.replace(`/historia/${memoryId}`);
    } catch {
      setFailure("A conexão caiu durante o envio. Confira em Nossa história se o texto foi salvo antes de tentar de novo.");
    } finally {
      setProgress(undefined);
    }
  });
  const busy = progress !== undefined;

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="grid max-w-2xl gap-6">
      <Field id={`${id}-titulo`} label="Título" error={errors.title?.message}>
        {(p) => <Input {...p} {...register("title")} className="h-13 font-phrase text-2xl" />}
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id={`${id}-data`} label="Quando foi" error={errors.memoryDate?.message}>
          {(p) => <Input type="date" {...p} {...register("memoryDate")} />}
        </Field>
        <Field id={`${id}-categoria`} label="Categoria" error={errors.category?.message}>
          {(p) => <NativeSelect options={memoryCategories} {...p} {...register("category")} />}
        </Field>
      </div>
      <Field id={`${id}-lugar`} label="Onde foi (opcional)" error={errors.locationName?.message}>
        {(p) => <Input {...p} {...register("locationName")} />}
      </Field>
      {places.length > 0 && (
        <Field id={`${id}-mapa`} label="Lugar do nosso mapa (opcional)" error={errors.placeId?.message}>
          {(p) => <NativeSelect options={{ "": "Nenhum", ...Object.fromEntries(places.map((x) => [x.id, x.name])) }} {...p} {...register("placeId")} />}
        </Field>
      )}
      <Field id={`${id}-texto`} label="O que aconteceu (opcional)" error={errors.description?.message}>
        {(p) => <Textarea className="min-h-44" {...p} {...register("description")} />}
      </Field>
      <MediaPicker files={files} onFiles={setFiles} existing={memory?.media} removed={removed} onRemoved={setRemoved} disabled={busy} />
      {failure && <p role="alert" className="border-l-2 border-destructive pl-3 text-destructive">{failure}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={busy}>Salvar memória</Button>
        <Button type="button" size="lg" variant="ghost" disabled={busy} onClick={() => router.back()}>Cancelar</Button>
        <span role="status">{progress}</span>
      </div>
    </form>
  );
}
