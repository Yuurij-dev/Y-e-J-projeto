import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div aria-busy="true" className="grid gap-6">
      <span className="sr-only" role="status">Virando a página…</span>
      <Skeleton className="h-12 w-3/4 max-w-xl" /><Skeleton className="h-6 w-1/2 max-w-sm" />
      <Skeleton className="mt-6 h-56 w-full" />
    </div>
  );
}
