import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmDelete } from "@/components/form/confirm-delete";
import { PhotoAlbum } from "@/components/media/lightbox";
import { FavoriteButton } from "@/components/memories/favorite-button";
import { Divider } from "@/components/ornaments";
import { ButtonLink } from "@/components/ui/button-link";
import { memoryCategories } from "@/config/labels";
import { requireSpace } from "@/lib/auth/session";
import { formatLongDate } from "@/lib/dates";
import { deleteMemory } from "@/lib/memories/actions";
import { getMemory } from "@/lib/memories/queries";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";

export const metadata: Metadata = { title: "Memória" };

export default function MemoryPage(props: PageProps<"/historia/[id]">) {
  return <Suspense fallback={<PageSkeleton />}><MemoryContent {...props} /></Suspense>;
}

async function MemoryContent({ params }: PageProps<"/historia/[id]">) {
  const { couple } = await requireSpace();
  const memory = await getMemory((await params).id);
  if (!memory) notFound();
  const author = couple.members.find((m) => m.user_id === memory.authorId)?.display_name;
  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/historia" className="inline-flex min-h-11 items-center underline underline-offset-4">Voltar para Nossa história</Link>
      <header className="mt-6 text-center">
        <p className="font-phrase text-2xl italic">{formatLongDate(memory.date)}</p>
        <h1 className="mt-3 font-title text-3xl leading-tight text-balance break-words text-wine sm:text-5xl">{memory.title}</h1>
        <p className="mt-4">{memoryCategories[memory.category]}{memory.location && `, ${memory.location}`}</p>
        {author && <p className="mt-1 font-phrase text-lg italic">Escrita por {author}</p>}
        <Divider className="mx-auto my-8" />
      </header>
      {memory.description && (
        <p className="mx-auto max-w-prose text-lg leading-loose break-words whitespace-pre-line first-letter:float-left first-letter:mt-2 first-letter:mr-3 first-letter:font-title first-letter:text-6xl first-letter:leading-[0.8] first-letter:text-bordeaux">
          {memory.description}
        </p>
      )}
      {memory.media.length > 0 && (
        <PhotoAlbum className={memory.media.length === 1 ? "mx-auto mt-10 max-w-lg columns-1 md:columns-1" : "mt-10"}
          items={memory.media.map((media) => ({ ...media, title: memory.title }))} />
      )}
      <footer className="mt-12 flex flex-wrap items-center gap-2 border-t border-gold-ink/50 pt-5">
        <FavoriteButton id={memory.id} favorite={memory.favorite} title={memory.title} />
        <ButtonLink href={`/historia/${memory.id}/editar`} variant="outline">Editar</ButtonLink>
        <ConfirmDelete action={deleteMemory.bind(null, memory.id)} redirectTo="/historia" title="Apagar esta memória?"
          description="O texto, as fotos e os vídeos somem para vocês dois. Não dá para desfazer." confirm="Apagar memória" />
      </footer>
    </article>
  );
}
