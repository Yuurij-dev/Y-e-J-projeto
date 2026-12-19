import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { LetterForm } from "@/components/letters/letter-form";
import { Divider } from "@/components/ornaments";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";
import { requireSpace } from "@/lib/auth/session";
import { todayIn } from "@/lib/dates";
import { getLetter } from "@/lib/letters/queries";

export const metadata: Metadata = { title: "Editar carta" };

export default function EditLetterPage(props: PageProps<"/cartas/[id]/editar">) {
  return <Suspense fallback={<PageSkeleton />}><EditLetterContent {...props} /></Suspense>;
}

async function EditLetterContent({ params }: PageProps<"/cartas/[id]/editar">) {
  const { couple, me, partner } = await requireSpace();
  const { id } = await params;
  const letter = await getLetter(id);
  if (!letter || letter.authorId !== me.user_id || !partner) notFound();
  if (letter.read) redirect(`/cartas/${id}`);
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-title text-3xl text-wine sm:text-4xl">Editar carta</h1>
      <Divider className="my-6" />
      <LetterForm coupleId={couple.id} recipient={partner.display_name} today={todayIn(couple.timezone)} letter={letter} />
    </div>
  );
}
