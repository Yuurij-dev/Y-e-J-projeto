"use client";

import { useState } from "react";
import { BookOpenIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TableOfContents } from "./table-of-contents";

export function MobileContents({ badges }: { badges?: Record<string, number> }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="lg" className="px-3 text-gold" />}>
        <BookOpenIcon aria-hidden="true" /> Sumário
        {badges && Object.values(badges).some((n) => n > 0) && <span aria-hidden="true" className="size-2 rounded-full bg-gold" />}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-night-soft p-6 text-warm-white">
        <DialogTitle className="font-title text-xl text-gold">Sumário</DialogTitle>
        <TableOfContents onNavigate={() => setOpen(false)} badges={badges} />
      </DialogContent>
    </Dialog>
  );
}
