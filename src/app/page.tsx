import { OpenBook } from "@/components/ornaments";
import { ButtonLink } from "@/components/ui/button-link";
import { book } from "@/config/book";

export default function CoverPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="relative w-full max-w-[min(30rem,calc((100dvh-2rem)*0.74))] min-w-[min(18rem,100%)]">
        {/* Miolo: as folhas aparecendo atrás da capa */}
        <div aria-hidden="true" className="absolute inset-y-2 -right-2 w-6 bg-[repeating-linear-gradient(90deg,#e9dcc2_0_1px,#b9a582_1px_2px)]" />
        <div className="leather relative flex aspect-[3/4] flex-col items-center justify-between p-[13%] text-center text-gold shadow-2xl shadow-black/70">
          <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[7%] bg-linear-to-r from-black/45 via-black/10 to-black/35" />
          <div aria-hidden="true" className="frame-gold pointer-events-none absolute inset-y-[3.5%] right-[4%] left-[10%]" />
          <div className="pl-[6%]">
            <h1 className="font-title text-[clamp(1.5rem,6.5vmin,2.6rem)] leading-tight">
              Nosso<br />Mundinho
            </h1>
            <p className="mt-2 font-script text-[clamp(1.5rem,5vmin,2.1rem)] text-warm-white">{book.couple}</p>
          </div>
          <OpenBook className="w-[72%] translate-x-[4%] [--book-fill:#401c2b]" />
          <div className="pl-[6%]">
            <p className="font-phrase text-[clamp(1.2rem,3.6vmin,1.6rem)] text-warm-white italic">{book.opening}</p>
            <ButtonLink href="/cantinho" size="lg" className="mt-4">Abrir nosso livro</ButtonLink>
          </div>
        </div>
      </div>
    </main>
  );
}
