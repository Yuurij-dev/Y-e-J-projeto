"use client";

import { useEffect } from "react";
import { markLetterRead } from "@/lib/letters/actions";

/** Avisa o servidor que o destinatário abriu a carta. Não mostra nada. */
export function MarkRead({ id }: { id: string }) {
  useEffect(() => { void markLetterRead(id); }, [id]);
  return null;
}
