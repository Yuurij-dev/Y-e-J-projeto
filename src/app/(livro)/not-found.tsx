import { ButtonLink } from "@/components/ui/button-link";

export default function BookNotFound() {
  return (
    <div className="grid max-w-prose justify-items-start gap-5">
      <h1 className="font-title text-3xl text-wine">Esta página não está no livro</h1>
      <p className="leading-relaxed">Ela pode ter sido apagada por um de vocês.</p>
      <ButtonLink href="/historia" size="lg">Ir para Nossa história</ButtonLink>
    </div>
  );
}
