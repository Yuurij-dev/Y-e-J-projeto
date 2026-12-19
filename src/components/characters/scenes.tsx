"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { Figure, type FigureProps } from "./figure";

export type SceneName =
  | "abertura" | "caminhar" | "abraco" | "encostar" | "ler" | "mapa" | "estrelas"
  | "conquista" | "foto" | "carta" | "capsula" | "calendario" | "roleta";

const GOLD = "#d6b779";
const WINE = "#702d3d";
const PAPER = "#f5ebdd";
const INK = "#604b3e";

type Placed = Partial<Omit<FigureProps, "who">> & { x?: number };
type Cfg = {
  yuri: Placed;
  julia: Placed;
  /** Desenhado antes dos personagens. */
  back?: ReactNode;
  /** Desenhado depois dos personagens. */
  front?: ReactNode;
  bounce?: boolean;
  label: string;
};

function Spark({ x, y, s = 1, d = 0 }: { x: number; y: number; s?: number; d?: number }) {
  const calm = useReducedMotion();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <motion.path
        d="M0,-9 Q1.5,-1.5 9,0 Q1.5,1.5 0,9 Q-1.5,1.5 -9,0 Q-1.5,-1.5 0,-9Z"
        fill={GOLD}
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        animate={calm ? undefined : { opacity: [0.3, 1, 0.3], scale: [0.8, 1.15, 0.8] }}
        transition={{ duration: 2.4, repeat: Infinity, delay: d }}
      />
    </g>
  );
}

function Wheel() {
  const calm = useReducedMotion();
  return (
    <g transform="translate(180,176)">
      <motion.g animate={calm ? undefined : { rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }}>
        <circle r="30" fill={PAPER} stroke={INK} strokeWidth="2" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M0,0 L0,-30 A30,30 0 0 1 21.2,-21.2Z" fill={i % 2 ? WINE : GOLD} transform={`rotate(${i * 45})`} />
        ))}
        <circle r="5" fill={INK} />
      </motion.g>
      <path d="M-5,-38 L5,-38 L0,-28Z" fill="#401c2b" />
    </g>
  );
}

const SCENES: Record<SceneName, Cfg> = {
  abertura: {
    label: "Yuri e Júlia acenando",
    yuri: { pose: "wave", mood: "laugh", flip: true, x: 40 },
    julia: { pose: "wave", mood: "laugh", x: 160, delay: 0.7 },
  },
  caminhar: {
    label: "Yuri e Júlia caminhando juntos",
    yuri: { pose: "walk", legs: "walk", x: 40 },
    julia: { pose: "walk", legs: "walk", x: 160, delay: 0.55 },
    bounce: true,
  },
  abraco: {
    label: "Yuri abraça Júlia",
    julia: { pose: "reach", flip: true, mood: "soft", tilt: -8, x: 150, delay: 0.6 },
    yuri: { pose: "reach", mood: "soft", tilt: 8, x: 70 },
  },
  encostar: {
    label: "Júlia apoia a cabeça no ombro de Yuri",
    yuri: { pose: "down", x: 70, mood: "smile" },
    julia: { pose: "down", tilt: -13, mood: "soft", x: 140, delay: 0.6 },
  },
  ler: {
    label: "Yuri e Júlia lendo um livro",
    yuri: { pose: "toward", legs: "sit", tilt: 6, look: { y: 2 }, mood: "soft", x: 30 },
    julia: { pose: "toward", legs: "sit", flip: true, tilt: -6, look: { y: 2 }, mood: "soft", x: 170, delay: 0.6 },
    front: (
      <g transform="translate(180,176)">
        <path d="M-30,-14 Q-15,-20 0,-12 Q15,-20 30,-14 L30,14 Q15,8 0,16 Q-15,8 -30,14Z" fill={PAPER} stroke={INK} strokeWidth="2" />
        <path d="M0,-12 L0,16" stroke={INK} strokeWidth="1.6" />
        <path d="M-24,-6 Q-14,-9 -6,-5 M-24,2 Q-14,-1 -6,3 M6,-5 Q14,-9 24,-6 M6,3 Q14,-1 24,2" stroke={INK} strokeOpacity=".5" fill="none" />
      </g>
    ),
  },
  mapa: {
    label: "Yuri e Júlia olhando um mapa",
    yuri: { pose: "toward", tilt: 6, look: { x: 2, y: 2 }, x: 30 },
    julia: { pose: "toward", flip: true, tilt: -6, look: { x: 2, y: 2 }, x: 170, delay: 0.6 },
    front: (
      <g transform="translate(180,170)">
        <path d="M-38,-28 L-13,-22 L13,-28 L38,-22 L38,26 L13,32 L-13,26 L-38,32Z" fill="#e9dcc2" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M-13,-22 L-13,26 M13,-28 L13,32" stroke={INK} strokeOpacity=".35" />
        <path d="M-28,12 Q-14,-10 0,4 T28,-8" stroke={WINE} strokeWidth="2" strokeDasharray="3 3" fill="none" />
        <path d="M24,-14 l8,0 M28,-18 l0,8" stroke={WINE} strokeWidth="2.4" strokeLinecap="round" />
      </g>
    ),
  },
  estrelas: {
    label: "Yuri e Júlia sentados olhando as estrelas",
    yuri: { pose: "down", legs: "sit", look: { x: 1, y: -3 }, tilt: 4, mood: "soft", x: 60 },
    julia: { pose: "down", legs: "sit", look: { x: -1, y: -3 }, tilt: -12, mood: "soft", x: 150, delay: 0.6 },
    back: (
      <g>
        <Spark x={50} y={30} s={0.9} />
        <Spark x={300} y={24} s={1.1} d={0.8} />
        <Spark x={330} y={90} s={0.6} d={1.4} />
        <Spark x={22} y={96} s={0.7} d={0.4} />
        <Spark x={180} y={14} s={0.7} d={1.8} />
      </g>
    ),
  },
  conquista: {
    label: "Yuri e Júlia comemorando",
    yuri: { pose: "cheer", mood: "laugh", x: 30 },
    julia: { pose: "cheer", mood: "laugh", x: 170, delay: 0.3 },
    bounce: true,
    back: (
      <g>
        <Spark x={160} y={40} s={1.2} />
        <Spark x={200} y={70} s={0.8} d={0.6} />
        <Spark x={22} y={50} s={0.8} d={1.2} />
        <Spark x={338} y={56} s={0.9} d={0.9} />
      </g>
    ),
  },
  foto: {
    label: "Yuri e Júlia segurando uma fotografia",
    yuri: { pose: "toward", tilt: 6, mood: "soft", x: 30 },
    julia: { pose: "toward", flip: true, tilt: -6, mood: "soft", x: 170, delay: 0.6 },
    front: (
      <g transform="translate(180,168) rotate(-4)">
        <rect x="-26" y="-30" width="52" height="62" fill={PAPER} stroke={INK} strokeWidth="1.6" />
        <rect x="-20" y="-24" width="40" height="40" fill="#702d3d" fillOpacity=".25" />
        <path d="M-20,16 L-8,2 L2,12 L10,4 L20,16Z" fill={WINE} fillOpacity=".5" />
        <circle cx="10" cy="-12" r="4" fill={GOLD} />
      </g>
    ),
  },
  carta: {
    label: "Yuri escrevendo uma carta para Júlia",
    yuri: { pose: "write", look: { y: 3 }, tilt: 6, mood: "soft", x: 20 },
    julia: { pose: "down", flip: true, tilt: -8, look: { x: -2, y: 1 }, mood: "soft", x: 180, delay: 0.6 },
    front: (
      <g>
        <rect x="14" y="198" width="156" height="14" fill="#401c2b" />
        <rect x="26" y="212" width="8" height="84" fill="#30151f" />
        <rect x="150" y="212" width="8" height="84" fill="#30151f" />
        <path d="M80,196 L128,196 L122,182 L86,182Z" fill={PAPER} stroke={INK} strokeWidth="1.4" />
        <motion.path d="M100,190 l5,-16" stroke={GOLD} strokeWidth="2.4" strokeLinecap="round" animate={{ x: [0, 4, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />
      </g>
    ),
  },
  capsula: {
    label: "Yuri e Júlia guardando a cápsula do tempo",
    yuri: { pose: "toward", tilt: 6, look: { y: 2 }, x: 30 },
    julia: { pose: "toward", flip: true, tilt: -6, look: { y: 2 }, x: 170, delay: 0.6 },
    front: (
      <g transform="translate(180,170)">
        <rect x="-26" y="-8" width="52" height="30" rx="2" fill="#702d3d" stroke="#401c2b" strokeWidth="2" />
        <path d="M-26,-8 Q0,-26 26,-8Z" fill="#8a3a4d" stroke="#401c2b" strokeWidth="2" />
        <rect x="-26" y="2" width="52" height="5" fill={GOLD} />
        <circle cy="4.5" r="5" fill={GOLD} stroke="#8c6a3a" />
      </g>
    ),
  },
  calendario: {
    label: "Yuri e Júlia observando um calendário",
    yuri: { pose: "point", tilt: 6, look: { x: 2, y: -1 }, x: 30 },
    julia: { pose: "point", flip: true, tilt: -6, look: { x: 2, y: -1 }, x: 170, delay: 0.6 },
    back: (
      <g transform="translate(180,92)">
        <rect x="-36" y="-34" width="72" height="84" fill={PAPER} stroke={INK} strokeWidth="2" />
        <rect x="-36" y="-34" width="72" height="16" fill={WINE} />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={-24 + (i % 4) * 16} cy={-4 + Math.floor(i / 4) * 16} r="2.4" fill={INK} fillOpacity=".55" />
        ))}
        <circle cx="8" cy="12" r="7" fill="none" stroke={WINE} strokeWidth="2" />
      </g>
    ),
  },
  roleta: {
    label: "Yuri e Júlia esperando o resultado da roleta",
    yuri: { pose: "toward", tilt: 6, look: { x: 2, y: 2 }, mood: "laugh", x: 30 },
    julia: { pose: "toward", flip: true, tilt: -6, look: { x: 2, y: 2 }, mood: "laugh", x: 170, delay: 0.6 },
    front: <Wheel />,
  },
};

/** Cena com Yuri e Júlia; cada cena usa exatamente os mesmos dois modelos. */
export function CharacterScene({ scene, className, label }: { scene: SceneName; className?: string; label?: string }) {
  const c = SCENES[scene];
  const calm = useReducedMotion();
  const { x: yx = 30, ...y } = c.yuri;
  const { x: jx = 170, ...j } = c.julia;
  const people = (
    <>
      <g transform={`translate(${jx},0)`}><Figure who="julia" {...j} /></g>
      <g transform={`translate(${yx},0)`}><Figure who="yuri" {...y} /></g>
    </>
  );
  return (
    <svg viewBox="0 0 360 300" className={className} role="img" aria-label={label ?? c.label}>
      {c.back}
      {c.bounce && !calm ? (
        <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: scene === "caminhar" ? 0.55 : 0.8, repeat: Infinity, ease: "easeInOut" }}>
          {people}
        </motion.g>
      ) : people}
      {c.front}
    </svg>
  );
}

/** Os dois lado a lado, de pé, sem cenário. */
export function CoupleCharacters({ className, pose = "down" }: { className?: string; pose?: "down" | "wave" }) {
  return (
    <svg viewBox="0 0 360 300" className={className} role="img" aria-label="Yuri e Júlia">
      <g transform="translate(160,0)"><Figure who="julia" pose={pose} mood="smile" delay={0.7} /></g>
      <g transform="translate(40,0)"><Figure who="yuri" pose={pose} mood="smile" flip={pose === "wave"} /></g>
    </svg>
  );
}

/** Mesmo que CharacterScene, para quando a ideia é "animação do casal". */
export const CoupleAnimation = CharacterScene;

/** Cena de cada capítulo do livro. */
export const chapterScene = {
  cantinho: "abertura",
  historia: "foto",
  sonhos: "mapa",
  conquistas: "conquista",
  cartas: "carta",
  capsula: "capsula",
  mapa: "mapa",
  calendario: "calendario",
  encontros: "roleta",
} as const satisfies Record<string, SceneName>;
