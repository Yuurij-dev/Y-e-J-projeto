import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Spread } from "@/components/book/spread";
import { ActionForm } from "@/components/form/action-form";
import { OpenBook, WaxSeal } from "@/components/ornaments";
import { isPerson, people, type Person } from "@/config/people";
import { signIn } from "@/lib/auth/actions";
import { safeNext } from "@/lib/auth/safe-next";
import { SpreadSkeleton } from "@/components/skeletons/spread-skeleton";

export const metadata: Metadata = { title: "Entrar" };
const link = "inline-flex min-h-11 items-center underline underline-offset-4";

export default function SignInPage(props: PageProps<"/entrar">) {
  return <Suspense fallback={<SpreadSkeleton />}><SignInContent {...props} /></Suspense>;
}

async function SignInContent({ searchParams }: PageProps<"/entrar">) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const person = isPerson(params.quem) ? params.quem : null;
  const href = (quem?: Person) => `/entrar?${new URLSearchParams({ ...(quem && { quem }), next })}`;

  if (person) {
    return (
      <Spread illustration={<OpenBook />} title={`Entrar como ${people[person].name}`}>
        <ActionForm key={person} schema="signInSchema" action={signIn.bind(null, person, next)} username={people[person].name}
          submit="Entrar" pending="Entrando…" fields={[{ name: "password", label: "Senha", type: "password", autoComplete: "current-password" }]}>
          <Link className={link} href={`/recuperar-senha?quem=${person}`}>Esqueci minha senha</Link>
        </ActionForm>
        <p className="mt-6"><Link className={link} href={href()}>Trocar de pessoa</Link></p>
      </Spread>
    );
  }
  return (
    <Spread illustration={<OpenBook />} title="Quem está abrindo o livro?">
      {params.aviso === "link" && (
        <p role="alert" className="mb-5 border-l-2 border-bordeaux pl-4 text-sm leading-relaxed">
          O link expirou, já foi usado ou foi aberto em outro navegador. Peça um novo em “Esqueci minha senha”.
        </p>
      )}
      <ul className="grid gap-4">
        {(Object.keys(people) as Person[]).map((key) => (
          <li key={key}>
            <Link href={href(key)} className="flex items-center gap-5 border border-gold-ink bg-card/60 p-4 font-phrase text-2xl text-wine hover:border-bordeaux hover:bg-card focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-bordeaux">
              <WaxSeal letters={people[key].initial} className="size-16 shrink-0" />Entrar como {people[key].name}
            </Link>
          </li>
        ))}
      </ul>
    </Spread>
  );
}
