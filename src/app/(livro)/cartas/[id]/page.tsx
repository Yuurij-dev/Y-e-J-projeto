import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmDelete } from "@/components/form/confirm-delete";
import { MarkRead } from "@/components/letters/mark-read";
import { PhotoAlbum } from "@/components/media/lightbox";
import { Divider } from "@/components/ornaments";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";
import { ButtonLink } from "@/components/ui/button-link";
import { requireSpace } from "@/lib/auth/session";
import { formatLongDate } from "@/lib/dates";
import { deleteLetter } from "@/lib/letters/actions";
import { getLetter } from "@/lib/letters/queries";

export const metadata: Metadata = { title: "Carta" };

export default function LetterPage(props: PageProps<"/cartas/[id]">) {
  return <Suspense fallback={<PageSkeleton />}><LetterContent {...props} /></Suspense>;
}

async function LetterContent({ params }: PageProps<"/cartas/[id]">) {
  const { me, partner } = await requireSpace();
  const letter = await getLetter((await params).id);
  if (!letter) notFound();
  const mine = letter.authorId === me.user_id;
  const author = mine ? me.display_name : (partner?.display_name ?? "Quem escreveu");
  const recipient = mine ? (partner?.display_name ?? "") : me.display_name;

  return (
    <article className="mx-auto max-w-3xl">
      {!mine && !letter.read && <MarkRead id={letter.id} />}
      <Link href={mine ? "/cartas?aba=enviadas" : "/cartas"} className="inline-flex min-h-11 items-center underline underline-offset-4">Voltar às cartas</Link>
      <p className="mt-4 text-sm">{mine ? `Carta que você enviou para ${recipient}` : `Carta recebida de ${author}`}</p>
      <p className="mt-1 font-phrase text-xl italic">{formatLongDate(letter.date)}</p>
      <h1 className="mt-1 font-title text-3xl leading-tight break-words text-wine sm:text-4xl">{letter.title}</h1>
      <Divider className="my-6" />
      <p className="font-script text-3xl text-bordeaux">Para {recipient}</p>
      <p className="mt-4 font-phrase text-2xl leading-relaxed break-words whitespace-pre-line">{letter.content}</p>
      <p className="mt-8 text-right font-script text-4xl text-bordeaux">{author}</p>
      {letter.photos.length > 0 && (
        <PhotoAlbum className="mt-10 grid-cols-2 gap-5 sm:grid-cols-3" items={letter.photos.map((p, i) => ({
          id: p.path, type: "image", full: p.full, thumb: p.thumb, width: null, height: null, title: `${letter.title}, foto ${i + 1}`,
        }))} />
      )}
      {mine && (
        <div className="mt-10 -ml-1 flex flex-wrap items-center gap-2 border-t border-gold-ink/40 pt-4">
          {letter.read
            ? <p className="px-1 text-sm">{recipient} já leu esta carta, por isso ela não pode mais ser editada.</p>
            : <ButtonLink href={`/cartas/${letter.id}/editar`} variant="outline">Editar carta</ButtonLink>}
          <ConfirmDelete action={deleteLetter.bind(null, letter.id)} title="Apagar esta carta?"
            description="Ela some para vocês dois, com as fotos. Não dá para desfazer." confirm="Apagar carta" redirectTo="/cartas?aba=enviadas" />
        </div>
      )}
    </article>
  );
}
