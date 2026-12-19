"use client";

import { Button } from "@/components/ui/button";

export default function BookError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="grid max-w-prose justify-items-start gap-5">
      <h1 className="font-title text-3xl text-wine">Esta página não abriu</h1>
      <p className="leading-relaxed">Nada do que vocês escreveram foi perdido. Verifique sua conexão e tente de novo.</p>
      <Button size="lg" onClick={reset}>Tentar de novo</Button>
    </div>
  );
}
