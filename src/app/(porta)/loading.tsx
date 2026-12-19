import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="grid min-h-dvh place-items-center px-3 py-6 sm:p-8" aria-busy="true">
      <span className="sr-only" role="status">Abrindo a página…</span>
      <div className="leather w-full max-w-md p-2 lg:max-w-5xl lg:p-3">
        <div className="paper grid min-h-[32rem] content-center gap-5 px-6 sm:px-12 lg:min-h-[38rem] lg:pl-[54%]">
          <Skeleton className="h-9 w-3/4" /><Skeleton className="h-5 w-full" />
          <Skeleton className="h-11 w-full" /><Skeleton className="h-11 w-full" /><Skeleton className="h-11 w-32" />
        </div>
      </div>
    </main>
  );
}
