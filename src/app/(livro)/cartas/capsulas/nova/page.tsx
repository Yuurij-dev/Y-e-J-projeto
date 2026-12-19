import { ChapterVignette } from "@/components/characters";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CapsuleForm } from "@/components/capsules/capsule-form";
import { Divider } from "@/components/ornaments";
import { PageSkeleton } from "@/components/skeletons/page-skeleton";
import { requireSpace } from "@/lib/auth/session";
import { todayIn } from "@/lib/dates";
import { addDays } from "@/lib/calendar/occurrences";

export const metadata: Metadata = { title: "Nova cápsula do tempo" };

export default function NewCapsulePage() {
  return <Suspense fallback={<PageSkeleton />}><NewCapsuleContent /></Suspense>;
}

async function NewCapsuleContent() {
  const { couple } = await requireSpace();
  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-end justify-between gap-5">
        <h1 className="font-title text-3xl text-wine sm:text-4xl">Nova cápsula do tempo</h1>
        <ChapterVignette scene="capsula" />
      </div>
      <Divider className="my-6" />
      <p className="mb-8 max-w-prose leading-relaxed">Escrevam agora o que querem reencontrar no futuro. A cápsula fica selada até o dia escolhido, e só então vocês dois poderão abrir.</p>
      <CapsuleForm coupleId={couple.id} tomorrow={addDays(todayIn(couple.timezone), 1)} />
    </div>
  );
}
