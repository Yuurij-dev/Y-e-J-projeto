"use client";

import { useId, useState } from "react";
import { ImagePlusIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setFeaturedPhoto } from "@/lib/couple/actions";
import { checkFile, IMAGE_ACCEPT, MediaError, uploadMedia } from "@/lib/media/upload";

export function FeaturedPhoto({ coupleId, url }: { coupleId: string; url: string | null }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const save = async (file: File | null) => {
    const problem = file && (file.type.startsWith("image/") ? checkFile(file) : "Escolha uma imagem.");
    if (problem) return void toast.error(problem);
    setBusy(true);
    try {
      const result = await setFeaturedPhoto(file ? (await uploadMedia(file, coupleId, "couple", coupleId)).path : null);
      if (result.ok) toast.success(result.message); else toast.error(result.message);
    } catch (error) {
      toast.error(error instanceof MediaError ? error.message : "A conexão caiu. Tente de novo.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto w-full max-w-sm">
      <input id={id} type="file" accept={IMAGE_ACCEPT} disabled={busy} className="peer sr-only"
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void save(file); }} />
      <div className="bg-[#fbf6ec] p-3 pb-4 shadow-xl shadow-ink/40 md:rotate-1">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="Fotografia principal do casal" className="aspect-[4/5] w-full object-cover" />
        ) : (
          <label htmlFor={id} className="grid aspect-[4/5] cursor-pointer place-content-center justify-items-center gap-3 border border-dashed border-gold-ink p-6 text-center hover:bg-parchment/50">
            <ImagePlusIcon aria-hidden="true" className="size-8 text-bordeaux" />
            <span className="font-phrase text-2xl leading-tight">{busy ? "Colando na página…" : "Cole aqui uma fotografia de vocês"}</span>
          </label>
        )}
      </div>
      {url && (
        <div className="mt-3 flex items-center justify-center gap-2 text-sm">
          <label htmlFor={id} className="inline-flex h-10 cursor-pointer items-center px-3 underline underline-offset-4">{busy ? "Salvando…" : "Trocar fotografia"}</label>
          <Button variant="ghost" disabled={busy} onClick={() => save(null)}>Retirar</Button>
        </div>
      )}
    </div>
  );
}
