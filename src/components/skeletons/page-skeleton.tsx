import { WaxSeal } from "@/components/ornaments";
import { Skeleton } from "@/components/ui/skeleton";

/** Carregamento com a identidade do livro: o selo de cera e as linhas de uma página em branco. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-6">
      <span className="sr-only" role="status">Virando a página…</span>
      <div className="flex items-center gap-4" aria-hidden="true">
        <WaxSeal className="size-12 animate-pulse motion-reduce:animate-none" />
        <p className="font-phrase text-xl italic">Virando a página…</p>
      </div>
      <Skeleton className="h-12 w-3/4 max-w-xl" /><Skeleton className="h-6 w-1/2 max-w-sm" />
      <Skeleton className="mt-6 h-56 w-full" />
    </div>
  );
}
