import Link from "next/link";
import { cn } from "@/lib/utils";

export type Choice = { label: string; href: string; active: boolean };

/** Escolhas que mudam o endereço: funcionam com voltar, compartilhar e sem JavaScript. */
export function Filters({ label, choices }: { label: string; choices: Choice[] }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-x-5">
        {choices.map(({ label: text, href, active }) => (
          <li key={text}>
            <Link href={href} scroll={false} aria-current={active ? "true" : undefined}
              className={cn("inline-flex min-h-11 items-center border-b-2 border-transparent hover:text-bordeaux", active && "border-bordeaux text-bordeaux")}>
              {text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Monta endereços trocando só os parâmetros informados; vazios somem. */
export function hrefBuilder(path: string, current: Record<string, string | undefined>) {
  return (changes: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...current, ...changes })) if (value) params.set(key, value);
    return params.size ? `${path}?${params}` : path;
  };
}
