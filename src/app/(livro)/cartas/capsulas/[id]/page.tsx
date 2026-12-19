import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OpenCapsuleButton } from "@/components/capsules/open-button";
import { ConfirmDelete } from "@/components/form/confirm-delete";
import { PhotoAlbum } from "@/components/media/lightbox";
import { Clock, Divider } from "@/components/ornaments";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";
import { requireSpace } from "@/lib/auth/session";
import { deleteCapsule } from "@/lib/capsules/actions";
import { getCapsule, readCapsule, type OpenCapsule } from "@/lib/capsules/queries";
import { daysBetween, formatLongDate, todayIn } from "@/lib/dates";

export const metadata: Metadata = { title: "Cápsula do tempo" };

export default function CapsulePage(props: PageProps<"/cartas/capsulas/[id]">) {
  return <Suspense fallback={<PageSkeleton />}><CapsuleContent {...props} /></Suspense>;
}

async function CapsuleContent({ params }: PageProps<"/cartas/capsulas/[id]">) {
  const { couple, me, partner } = await requireSpace();
  const capsule = await getCapsule((await params).id);
  if (!capsule) notFound();
  const today = todayIn(couple.timezone);
  const opensOn = todayIn(couple.timezone, new Date(capsule.opensAt));
  const due = new Date(capsule.opensAt) <= new Date();
  const sealedBy = capsule.createdBy === me.user_id ? me.display_name : partner?.display_name;
  const mine = capsule.createdBy === me.user_id;
  const back = <Link href="/cartas?aba=capsulas" className="inline-flex min-h-11 items-center underline underline-offset-4">Voltar às cápsulas</Link>;

  // Só pede o conteúdo depois da data: antes dela o banco recusaria.
  const opened = due && capsule.openedAt ? await readCapsule(capsule.id) : null;
  if (opened) return <Opened capsule={opened} back={back} sealedBy={sealedBy} />;

  const left = daysBetween(today, opensOn);
  return (
    <div className="mx-auto grid max-w-2xl justify-items-center gap-5 text-center">
      <div className="justify-self-start">{back}</div>
      <Clock className="w-40 [--book-fill:#f5ebdd]" />
      <h1 className="font-title text-3xl leading-tight break-words text-wine sm:text-4xl">{capsule.title}</h1>
      <Divider className="w-48" />
      {due ? (
        <>
          <p className="font-phrase text-2xl leading-snug">Chegou o dia. Esta cápsula foi selada {sealedBy ? `por ${sealedBy} ` : ""}em {formatLongDate(todayIn(couple.timezone, new Date(capsule.createdAt)))}.</p>
          <OpenCapsuleButton id={capsule.id} />
        </>
      ) : (
        <>
          <p className="font-phrase text-2xl leading-snug">
            Selada {sealedBy ? `por ${sealedBy} ` : ""}em {formatLongDate(todayIn(couple.timezone, new Date(capsule.createdAt)))}.
            Abre em {formatLongDate(opensOn)}, {left === 1 ? "falta 1 dia" : `faltam ${left} dias`}.
          </p>
          <p className="max-w-prose leading-relaxed">Até lá, o que está dentro fica guardado no servidor e ninguém consegue ler, nem quem a selou.</p>
        </>
      )}
      {mine && !due && (
        <ConfirmDelete action={deleteCapsule.bind(null, capsule.id)} title="Desfazer esta cápsula?"
          description="Tudo o que foi guardado nela é apagado, com as fotos. Não dá para desfazer." trigger="Desfazer cápsula" confirm="Apagar cápsula" redirectTo="/cartas?aba=capsulas" />
      )}
    </div>
  );
}

function Section({ title, text }: { title: string; text: string | null }) {
  return text ? (
    <section className="mt-8">
      <h2 className="font-title text-xl text-bordeaux">{title}</h2>
      <p className="mt-2 font-phrase text-2xl leading-relaxed break-words whitespace-pre-line">{text}</p>
    </section>
  ) : null;
}

function Opened({ capsule, back, sealedBy }: { capsule: OpenCapsule; back: React.ReactNode; sealedBy?: string }) {
  return (
    <article className="mx-auto max-w-3xl">
      {back}
      <p className="mt-4 font-phrase text-xl italic">Aberta em {formatLongDate(capsule.openedAt!.slice(0, 10))}{sealedBy && `, selada por ${sealedBy}`}</p>
      <h1 className="mt-1 font-title text-3xl leading-tight break-words text-wine sm:text-4xl">{capsule.title}</h1>
      <Divider className="my-6" />
      <Section title="O que guardamos" text={capsule.content} />
      <Section title="O que esperávamos do futuro" text={capsule.expectations} />
      <Section title="Uma mensagem" text={capsule.personalMessage} />
      {capsule.photos.length > 0 && (
        <PhotoAlbum className="mt-10 grid-cols-2 gap-5 sm:grid-cols-3" items={capsule.photos.map((p, i) => ({
          id: p.path, type: "image", full: p.full, thumb: p.thumb, width: null, height: null, title: `${capsule.title}, foto ${i + 1}`,
        }))} />
      )}
    </article>
  );
}
