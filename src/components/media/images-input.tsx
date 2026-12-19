"use client";

import { useId } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { checkFile, IMAGE_ACCEPT } from "@/lib/media/upload";

/** Escolha de fotos (sem vídeos), com limite. Os arquivos só sobem quando o formulário é salvo. */
export function ImagesInput({ files, onFiles, max, room, disabled, label = "Fotos (opcional)" }: {
  files: File[]; onFiles: (files: File[]) => void; max: number; room?: number; disabled?: boolean; label?: string;
}) {
  const id = useId();
  const left = (room ?? max) - files.length;
  const add = (list: FileList | null) => {
    const valid = [...(list ?? [])].filter((f) => {
      const problem = f.type.startsWith("image/") ? checkFile(f) : "use só fotos.";
      if (problem) toast.error(`${f.name}: ${problem}`);
      return !problem;
    });
    if (valid.length > left) toast.error(`Cabem mais ${Math.max(left, 0)} ${left === 1 ? "foto" : "fotos"}.`);
    onFiles([...files, ...valid.slice(0, Math.max(left, 0))]);
  };
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {left > 0 && <Input id={id} type="file" accept={IMAGE_ACCEPT} multiple disabled={disabled} className="py-2 text-sm"
        onChange={(e) => { add(e.target.files); e.target.value = ""; }} />}
      {files.length > 0 && (
        <ul className="grid gap-1 text-sm">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3">
              <span className="min-w-0 truncate">{f.name}</span>
              <button type="button" disabled={disabled} className="min-h-11 shrink-0 px-2 text-destructive underline underline-offset-4"
                onClick={() => onFiles(files.filter((_, j) => j !== i))}>Tirar</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
