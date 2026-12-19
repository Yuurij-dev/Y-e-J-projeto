"use client";

import { useEffect, useId, useState } from "react";
import { ImagePlusIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { checkFile, MEDIA_ACCEPT } from "@/lib/media/upload";
import { cn } from "@/lib/utils";
import { Print } from "./print";

type Existing = { id: string; type: "image" | "video"; thumb: string; width: number | null; height: number | null };

function FilePreview({ file }: { file: File }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const next = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a URL é um recurso do navegador, criado e liberado junto com o componente
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  const type = file.type.startsWith("image/") ? "image" : "video";
  return url ? <Print square alt={file.name} media={{ type, thumb: url, width: null, height: null }} /> : null;
}

const corner = "absolute -top-2 -right-2 grid size-9 place-items-center rounded-full bg-bordeaux text-warm-white shadow focus-visible:outline-3 focus-visible:outline-wine";

/** Escolhe arquivos novos e marca os atuais para remoção. Nada muda antes de salvar. */
export function MediaPicker({ files, onFiles, existing = [], removed = [], onRemoved, disabled }: {
  files: File[]; onFiles: (files: File[]) => void; existing?: Existing[]; removed?: string[];
  onRemoved?: (ids: string[]) => void; disabled?: boolean;
}) {
  const id = useId();
  const add = (list: FileList | null) => {
    const chosen = [...(list ?? [])];
    for (const problem of chosen.map(checkFile)) if (problem) toast.error(problem);
    onFiles([...files, ...chosen.filter((f) => !checkFile(f))]);
  };
  return (
    <fieldset disabled={disabled} className="grid gap-3">
      <legend className="mb-2 text-sm font-medium">Fotografias e vídeos</legend>
      <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4">
        {existing.map((media, i) => {
          const off = removed.includes(media.id);
          return (
            <li key={media.id} className="relative">
              <Print square media={media} alt={`Arquivo ${i + 1}`} className={cn(off && "opacity-30")} />
              <button type="button" className={corner} aria-label={off ? `Manter arquivo ${i + 1}` : `Retirar arquivo ${i + 1}`}
                onClick={() => onRemoved?.(off ? removed.filter((r) => r !== media.id) : [...removed, media.id])}>
                {off ? <RotateCcwIcon className="size-4" /> : <XIcon className="size-4" />}
              </button>
            </li>
          );
        })}
        {files.map((file, i) => (
          <li key={`${file.name}-${file.lastModified}-${i}`} className="relative">
            <FilePreview file={file} />
            <button type="button" className={corner} aria-label={`Retirar ${file.name}`} onClick={() => onFiles(files.filter((_, j) => j !== i))}>
              <XIcon className="size-4" />
            </button>
          </li>
        ))}
        <li>
          <input id={id} type="file" multiple accept={MEDIA_ACCEPT} className="peer sr-only"
            onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
          <label htmlFor={id} className="grid aspect-square cursor-pointer place-content-center justify-items-center gap-2 border border-dashed border-gold-ink p-2 text-center text-sm peer-focus-visible:outline-3 peer-focus-visible:outline-bordeaux hover:bg-card/60">
            <ImagePlusIcon aria-hidden="true" className="text-bordeaux" />Adicionar
          </label>
        </li>
      </ul>
      <p className="text-sm">As fotos são reduzidas e perdem a localização do GPS antes do envio. Vídeos: até 50 MB.</p>
    </fieldset>
  );
}
