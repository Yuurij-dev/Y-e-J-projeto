import type { ReactNode, SVGProps } from "react";
import { book } from "@/config/book";
import { cn } from "@/lib/utils";

/* Ilustrações originais do livro. São decorativas (aria-hidden) e herdam a cor
   do texto, para funcionar tanto no couro quanto no pergaminho. */

function Drawing({ children, ...props }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth={1.5}
      strokeLinecap="round" strokeLinejoin="round" {...props}>
      {children}
    </svg>
  );
}

const STAR = "M0-10C1-3 3-1 10 0C3 1 1 3 0 10C-1 3-3 1-10 0C-3-1-1-3 0-10Z";

function Star({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <path d={STAR} transform={`translate(${x} ${y}) scale(${s})`} fill="currentColor" stroke="none" />;
}

export function Divider({ className }: { className?: string }) {
  return (
    <Drawing viewBox="0 0 240 24" className={cn("h-6 w-60 max-w-full text-gold-ink", className)}>
      <path d="M4 12H84M156 12H236" />
      <path d="M84 12C92 12 94 4 101 5C107 6 105 13 100 12M84 12C92 12 94 20 101 19M156 12C148 12 146 20 139 19C133 18 135 11 140 12M156 12C148 12 146 4 139 5" />
      <Star x={120} y={12} />
      <circle cx="4" cy="12" r="1.5" fill="currentColor" /><circle cx="236" cy="12" r="1.5" fill="currentColor" />
    </Drawing>
  );
}

const LEAF = "M0 0C5-9 15-12 25-9C20 0 10 4 0 0ZM0 0C8-3 15-6 21-7";

/** Ramo com folhas e botões. */
function Branch({ transform }: { transform?: string }) {
  return (
    <g transform={transform}>
      <path d="M0 0C10-25 12-55 2-88" />
      <path d={LEAF} transform="translate(5 -14)" />
      <path d={LEAF} transform="translate(8 -27) scale(-1 1)" />
      <path d={LEAF} transform="translate(9 -42) scale(.9)" />
      <path d={LEAF} transform="translate(9 -55) scale(-.85 .85)" />
      <path d={LEAF} transform="translate(7 -69) scale(.7)" />
      <path d="M2-88C-5-92-5-101 2-106C9-101 9-92 2-88ZM2-88V-98" />
    </g>
  );
}

export function OpenBook({ className }: { className?: string }) {
  return (
    <Drawing viewBox="0 0 240 200" className={className}>
      <Branch transform="translate(62 150) rotate(-24)" />
      <Branch transform="translate(178 150) scale(-1 1) rotate(-24)" />
      <path fill="var(--book-fill, transparent)" d="M120 110C103 96 76 94 50 101V164C76 157 103 159 120 173C137 159 164 157 190 164V101C164 94 137 96 120 110Z" />
      <path d="M120 110V173M50 107L42 110V174C72 165 102 167 120 180C138 167 168 165 198 174V110L190 107" />
      <path strokeWidth={1} d="M62 113C78 109 94 111 108 119M62 124C78 120 94 122 108 130M62 135C78 131 94 133 108 141M178 113C162 109 146 111 132 119M178 124C162 120 146 122 132 130M178 135C162 131 146 133 132 141" />
      <Star x={120} y={58} s={1.7} /><Star x={96} y={80} s={0.6} /><Star x={145} y={82} s={0.75} />
      <Star x={103} y={34} s={0.5} /><Star x={139} y={30} s={0.65} />
    </Drawing>
  );
}

export function SealedLetter({ className }: { className?: string }) {
  return (
    <Drawing viewBox="0 0 240 200" className={className}>
      <Branch transform="translate(45 138) rotate(-14)" />
      <Branch transform="translate(195 138) scale(-1 1) rotate(-14)" />
      <path fill="var(--book-fill, transparent)" d="M42 72H198V172H42Z" />
      <path d="M42 72L120 132L198 72M42 172L99 116M198 172L141 116M48 78V166H192V78" />
      <circle cx="120" cy="126" r="17" fill="#702d3d" stroke="#401c2b" /><circle cx="120" cy="126" r="12" stroke="#d6b779" strokeWidth={1} />
      <g color="#d6b779"><Star x={120} y={126} s={0.8} /></g>
      <Star x={120} y={42} s={1.2} /><Star x={96} y={54} s={0.5} /><Star x={145} y={55} s={0.6} />
    </Drawing>
  );
}

export function Clock({ className }: { className?: string }) {
  return (
    <Drawing viewBox="0 0 240 200" className={className}>
      <Branch transform="translate(58 182) rotate(-12)" />
      <Branch transform="translate(182 182) scale(-1 1) rotate(-12)" />
      <circle cx="120" cy="112" r="62" fill="var(--book-fill, transparent)" /><circle cx="120" cy="112" r="55" strokeWidth={1} />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={i % 3 ? "M120 63V69" : "M120 61V74"} strokeWidth={i % 3 ? 1.2 : 2.5} transform={`rotate(${i * 30} 120 112)`} />
      ))}
      <path strokeWidth={2.2} d="M120 112L96 90M120 112L147 78" /><circle cx="120" cy="112" r="3.5" fill="currentColor" />
      <path d="M112 50V42H128V50M120 42V36" /><circle cx="120" cy="26" r="10" />
    </Drawing>
  );
}

export function MapCompass({ className }: { className?: string }) {
  return (
    <Drawing viewBox="0 0 240 200" className={className}>
      <path fill="var(--book-fill, transparent)" d="M28 52L82 34L158 54L212 36V152L158 170L82 150L28 168Z" />
      <path strokeWidth={1} d="M82 34V150M158 54V170" />
      <path strokeWidth={1} d="M36 92C50 84 60 98 74 88M36 102C50 94 60 108 74 98M168 136L178 118L186 130L192 122L204 144" />
      <path strokeDasharray="1 7" strokeWidth={2.2} d="M48 144C70 120 92 144 110 122C122 104 160 104 190 72" />
      <path d="M185 67L195 77M195 67L185 77" strokeWidth={2.2} />
      <g transform="translate(120 86)"><circle r="24" /><circle r="19" strokeWidth={1} /><Star x={0} y={0} s={2.2} /></g>
    </Drawing>
  );
}

/** Selo de cera com as iniciais do casal. */
export function WaxSeal({ className, letters = book.initials.join("") }: { className?: string; letters?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100" className={cn("size-16", className)}>
      <path fill="#5a2230" d="M50 4C60 2 66 10 75 13C85 16 92 24 92 35C92 43 98 49 95 59C92 69 86 73 81 81C75 91 65 91 56 94C46 98 38 95 30 90C21 86 13 82 9 72C6 63 4 56 6 46C8 37 8 29 15 21C22 12 30 13 38 8C42 6 45 4 50 4Z" />
      <circle cx="50" cy="50" r="33" fill="#702d3d" stroke="#401c2b" strokeWidth="2" />
      <path d="M22 42A30 30 0 0 1 58 21" fill="none" stroke="#f5ebdd" strokeOpacity=".28" strokeWidth="2.5" strokeLinecap="round" />
      <text x="50" y={letters.length > 1 ? 59 : 62} textAnchor="middle" fontSize={letters.length > 1 ? 26 : 34} fill="#d6b779" style={{ fontFamily: "var(--font-cinzel)" }}>
        {letters}
      </text>
    </svg>
  );
}
