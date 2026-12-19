"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/action-result";

export function ConfirmDelete({ action, title, description, trigger = "Apagar", confirm, redirectTo }: {
  action: () => Promise<ActionResult>; title: string; description: string; trigger?: string; confirm: string; redirectTo?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const run = () => startTransition(async () => {
    const result = await action();
    if (!result.ok) return void toast.error(result.message);
    setOpen(false);
    toast.success(result.message);
    if (redirectTo) router.replace(redirectTo);
  });
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="ghost" className="text-destructive" />}>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="paper gap-5 p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg text-wine">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-base">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="m-0 border-0 bg-transparent p-0">
          <AlertDialogCancel size="lg">Manter</AlertDialogCancel>
          <Button size="lg" onClick={run} disabled={pending}>{pending ? "Apagando…" : confirm}</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
