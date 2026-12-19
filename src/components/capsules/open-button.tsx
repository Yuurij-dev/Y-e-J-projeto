"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { openCapsule } from "@/lib/capsules/actions";

export function OpenCapsuleButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button size="lg" disabled={pending} onClick={() => startTransition(async () => {
      const result = await openCapsule(id);
      if (!result.ok) return void toast.error(result.message);
      router.refresh();
    })}>{pending ? "Abrindo…" : "Abrir a cápsula"}</Button>
  );
}
