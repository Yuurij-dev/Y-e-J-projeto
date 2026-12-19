"use client";

import { useOptimistic, useTransition } from "react";
import { HeartIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setFavorite } from "@/lib/memories/actions";
import { cn } from "@/lib/utils";

export function FavoriteButton({ id, favorite, title }: { id: string; favorite: boolean; title: string }) {
  const [shown, setShown] = useOptimistic(favorite);
  const [, startTransition] = useTransition();
  const toggle = () => startTransition(async () => {
    setShown(!shown);
    const result = await setFavorite(id, !shown);
    if (!result.ok) toast.error(result.message);
  });
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-pressed={shown} aria-label={`Favoritar ${title}`}>
      <HeartIcon className={cn("size-5 text-bordeaux", shown && "fill-bordeaux")} />
    </Button>
  );
}
