"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createInvite, revokeInvite } from "@/lib/couple/actions";

export function InvitePanel() {
  const [link, setLink] = useState<string>();
  const [pending, startTransition] = useTransition();

  const create = () => startTransition(async () => {
    const result = await createInvite();
    if (result.ok) setLink(result.data);
    else toast.error(result.message);
  });
  const revoke = () => startTransition(async () => {
    const result = await revokeInvite();
    if (!result.ok) return void toast.error(result.message);
    setLink(undefined);
    toast.success(result.message);
  });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link!);
      toast.success("Link copiado.");
    } catch {
      toast.error("Não foi possível copiar. Selecione o link e copie à mão.");
    }
  };

  if (!link) {
    return (
      <div className="grid justify-items-start gap-3">
        <p className="leading-relaxed">O link serve para uma pessoa só e vale por 7 dias. Criar outro cancela o anterior.</p>
        <Button size="lg" onClick={create} disabled={pending}>{pending ? "Criando…" : "Criar convite"}</Button>
      </div>
    );
  }
  return (
    <div className="grid gap-3">
      <Label htmlFor="link-convite">Link do convite</Label>
      <Input id="link-convite" readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
      <p className="text-sm">Copie agora: por segurança, este link não aparece de novo.</p>
      <div className="flex flex-wrap gap-3">
        <Button size="lg" onClick={copy}>Copiar link</Button>
        <Button size="lg" variant="outline" onClick={revoke} disabled={pending}>Cancelar convite</Button>
      </div>
    </div>
  );
}
