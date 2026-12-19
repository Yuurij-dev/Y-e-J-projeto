import type { ComponentProps, ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type ControlProps = { id: string; "aria-invalid"?: true; "aria-describedby"?: string };

/** Rótulo, controle, dica e erro, já ligados para leitores de tela. */
export function Field({ id, label, error, hint, children }: {
  id: string; label: string; error?: string; hint?: string; children: (props: ControlProps) => ReactNode;
}) {
  const note = error ?? hint;
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": note ? `${id}-nota` : undefined })}
      {note && <p id={`${id}-nota`} className={cn("text-sm", error && "text-destructive")}>{note}</p>}
    </div>
  );
}

export function NativeSelect({ className, options, ...props }: ComponentProps<"select"> & { options: Record<string, string> }) {
  return (
    <select className={cn("h-11 w-full border-0 border-b border-input bg-card/60 px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50", className)} {...props}>
      {Object.entries(options).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
  );
}
