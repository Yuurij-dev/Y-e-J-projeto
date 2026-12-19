"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ActionForm } from "@/components/form/action-form";
import { ConfirmDelete } from "@/components/form/confirm-delete";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { deleteQuote, featureQuote, saveQuote } from "@/lib/quotes/actions";

export type Quote = { id: string; content: string; featured: boolean };

export function QuotesDialog({ quotes }: { quotes: Quote[] }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [pending, startTransition] = useTransition();
  const feature = (id: string) => startTransition(async () => {
    const result = await featureQuote(id);
    if (result.ok) toast.success(result.message); else toast.error(result.message);
  });
  return (
    <Dialog onOpenChange={() => setEditing(null)}>
      <DialogTrigger render={<Button variant="outline" />}>{quotes.length ? "Nossas frases" : "Escrever uma frase"}</DialogTrigger>
      <DialogContent className="paper max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 text-base sm:max-w-xl sm:p-8">
        <DialogTitle className="font-title text-2xl text-wine">Uma frase para nós</DialogTitle>
        <ActionForm key={round} schema="quoteSchema" action={saveQuote.bind(null, null)} success="toast" submit="Guardar frase" pending="Guardando…"
          onDone={() => setRound((r) => r + 1)} fields={[{ name: "content", label: "Nova frase", type: "textarea" }]} />
        {quotes.length > 0 && (
          <ul className="divide-y divide-gold-ink/40 border-t border-gold-ink/40">
            {quotes.map((quote) => (
              <li key={quote.id} className="py-4">
                {editing === quote.id ? (
                  <ActionForm schema="quoteSchema" action={saveQuote.bind(null, quote.id)} success="toast" submit="Salvar frase" pending="Salvando…"
                    onDone={() => setEditing(null)} fields={[{ name: "content", label: "Frase", type: "textarea", defaultValue: quote.content }]}>
                    <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
                  </ActionForm>
                ) : (
                  <>
                    <p className="font-phrase text-xl leading-snug break-words whitespace-pre-line italic">{quote.content}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {quote.featured ? <span className="pr-3 text-sm text-bordeaux">Em destaque</span>
                        : <Button variant="outline" disabled={pending} onClick={() => feature(quote.id)}>Destacar</Button>}
                      <Button variant="ghost" onClick={() => setEditing(quote.id)}>Editar</Button>
                      <ConfirmDelete action={deleteQuote.bind(null, quote.id)} title="Apagar esta frase?" description="Não dá para desfazer." confirm="Apagar frase" />
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
