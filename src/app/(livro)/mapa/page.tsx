import { ChapterVignette } from "@/components/characters";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Filters, hrefBuilder } from "@/components/book/filters";
import { MapBoard } from "@/components/map/map-board";
import { PlaceDialog } from "@/components/map/place-dialog";
import { Divider, MapCompass } from "@/components/ornaments";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";
import { isKey, keysOf, placeCategories } from "@/config/labels";
import { requireSpace } from "@/lib/auth/session";
import { listPlaces } from "@/lib/places/queries";

export const metadata: Metadata = { title: "Nosso mapa" };

export default function MapPage(props: PageProps<"/mapa">) {
  return <Suspense fallback={<PageSkeleton />}><MapContent {...props} /></Suspense>;
}

const statuses = { visited: "Já fomos", wishlist: "Queremos conhecer" } as const;

async function MapContent({ searchParams }: PageProps<"/mapa">) {
  const { couple } = await requireSpace();
  const params = await searchParams;
  const status = isKey(statuses, params.situacao) ? params.situacao : undefined;
  const category = isKey(placeCategories, params.categoria) ? params.categoria : undefined;
  const favorites = params.favoritos === "1";
  const all = await listPlaces();
  const places = all.filter((p) => (!status || p.status === status) && (!category || p.category === category) && (!favorites || p.favorite));
  const filtered = !!(status || category || favorites);
  const href = hrefBuilder("/mapa", { situacao: status, categoria: category, favoritos: favorites ? "1" : undefined });

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="font-title text-3xl text-wine sm:text-5xl">Nosso mapa</h1>
        <ChapterVignette scene="caminhar" />
        {all.length > 0 && <PlaceDialog />}
      </div>
      <Divider className="my-6" />
      {all.length === 0 ? (
        <div className="mx-auto grid max-w-lg justify-items-center gap-5 py-10 text-center">
          <MapCompass className="w-64 [--book-fill:#f5ebdd]" />
          <h2 className="font-title text-2xl text-wine">O mundo à espera</h2>
          <p className="leading-relaxed">Marquem os lugares onde já estiveram e os que ainda querem conhecer. Cada um ganha uma ficha com fotos e memórias.</p>
          <PlaceDialog />
        </div>
      ) : (
        <>
          <div className="mb-6 grid gap-1 border-b border-gold-ink/50 pb-3">
            <Filters label="Filtrar por situação" choices={[
              { label: "Todos", href: href({ situacao: undefined }), active: !status },
              ...keysOf(statuses).map((key) => ({ label: statuses[key], href: href({ situacao: key }), active: key === status })),
              { label: "Favoritos", href: href({ favoritos: favorites ? undefined : "1" }), active: favorites },
            ]} />
            <Filters label="Filtrar por tipo" choices={[
              { label: "Todos os tipos", href: href({ categoria: undefined }), active: !category },
              ...keysOf(placeCategories).map((key) => ({ label: placeCategories[key], href: href({ categoria: key }), active: key === category })),
            ]} />
          </div>
          {places.length === 0 && filtered
            ? <p className="font-phrase text-2xl italic">Nenhum lugar combina com esse filtro.</p>
            : <MapBoard places={places} coupleId={couple.id} />}
        </>
      )}
    </div>
  );
}
