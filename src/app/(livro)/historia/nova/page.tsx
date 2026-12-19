import type { Metadata } from "next";
import { Suspense } from "react";
import { MemoryForm } from "@/components/memories/memory-form";
import { requireSpace } from "@/lib/auth/session";
import { isUuid } from "@/lib/media/paths";
import { listPlaceOptions } from "@/lib/places/queries";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";

export const metadata: Metadata = { title: "Escrever memória" };

export default function NewMemoryPage(props: PageProps<"/historia/nova">) {
  return <Suspense fallback={<PageSkeleton />}><NewMemoryContent {...props} /></Suspense>;
}

async function NewMemoryContent({ searchParams }: PageProps<"/historia/nova">) {
  const { couple } = await requireSpace();
  const [places, { lugar }] = await Promise.all([listPlaceOptions(), searchParams]);
  const place = typeof lugar === "string" && isUuid(lugar) ? places.find((p) => p.id === lugar) : undefined;
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-8 font-title text-3xl text-wine sm:text-4xl">Escrever memória</h1>
      <MemoryForm coupleId={couple.id} places={places} initial={place && { placeId: place.id, locationName: place.name }} />
    </div>
  );
}
