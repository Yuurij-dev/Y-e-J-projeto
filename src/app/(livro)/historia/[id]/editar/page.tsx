import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MemoryForm } from "@/components/memories/memory-form";
import { requireSpace } from "@/lib/auth/session";
import { listPlaceOptions } from "@/lib/places/queries";
import { getMemory } from "@/lib/memories/queries";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";

export const metadata: Metadata = { title: "Editar memória" };

export default function EditMemoryPage(props: PageProps<"/historia/[id]/editar">) {
  return <Suspense fallback={<PageSkeleton />}><EditMemoryContent {...props} /></Suspense>;
}

async function EditMemoryContent({ params }: PageProps<"/historia/[id]/editar">) {
  const { couple } = await requireSpace();
  const [memory, places] = await Promise.all([getMemory((await params).id), listPlaceOptions()]);
  if (!memory) notFound();
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-8 font-title text-3xl text-wine sm:text-4xl">Editar memória</h1>
      <MemoryForm coupleId={couple.id} memory={memory} places={places} />
    </div>
  );
}
