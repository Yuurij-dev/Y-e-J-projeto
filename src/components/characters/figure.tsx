"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";

/**
 * Modelo oficial de Yuri e Júlia (ilustração vetorial). Todas as cenas usam estes dois desenhos:
 * rosto, cabelo, tom de pele, proporções e roupas só mudam aqui, nunca em uma cena isolada.
 * Roupas fixas: camiseta preta oversized com Homem-Aranha vermelho e calça de pijama xadrez.
 */

export type Pose = "down" | "wave" | "hold" | "toward" | "cheer" | "point" | "reach" | "write" | "walk";
export type Legs = "stand" | "walk" | "sit";
export type Mood = "smile" | "laugh" | "soft";
export type Who = "yuri" | "julia";

export type FigureProps = {
  who: Who;
  pose?: Pose;
  legs?: Legs;
  mood?: Mood;
  /** Inclinação da cabeça em graus (positivo inclina para a direita da tela). */
  tilt?: number;
  /** Para onde os olhos olham, de -3 a 3. */
  look?: { x?: number; y?: number };
  /** Espelha o desenho, para olhar para a esquerda. */
  flip?: boolean;
  /** Atraso das animações, para os dois não piscarem juntos. */
  delay?: number;
};

type P = [number, number];
type Arm = { sh: P; el: P; ha: P };

const mirror = (a: Arm): Arm => ({ sh: [160 - a.sh[0], a.sh[1]], el: [160 - a.el[0], a.el[1]], ha: [160 - a.ha[0], a.ha[1]] });
const DOWN: Arm = { sh: [47, 136], el: [38, 172], ha: [40, 206] };
const POSES: Record<Pose, [Arm, Arm]> = {
  down: [DOWN, mirror(DOWN)],
  walk: [DOWN, mirror(DOWN)],
  wave: [DOWN, { sh: [113, 136], el: [134, 120], ha: [138, 78] }],
  hold: [{ sh: [47, 136], el: [44, 178], ha: [70, 176] }, { sh: [113, 136], el: [116, 178], ha: [90, 176] }],
  toward: [DOWN, { sh: [113, 136], el: [126, 172], ha: [130, 160] }],
  cheer: [{ sh: [47, 136], el: [34, 104], ha: [30, 58] }, { sh: [113, 136], el: [126, 104], ha: [130, 58] }],
  point: [DOWN, { sh: [113, 136], el: [136, 144], ha: [160, 128] }],
  reach: [DOWN, { sh: [113, 136], el: [140, 164], ha: [178, 150] }],
  write: [{ sh: [47, 136], el: [46, 176], ha: [66, 190] }, { sh: [113, 136], el: [112, 178], ha: [92, 196] }],
};

const SKIN = {
  yuri: { base: "#b87b55", shade: "#96603f", light: "#d29a73" },
  julia: { base: "#f3d3bb", shade: "#dcae92", light: "#fbe6d4" },
};
const still = { transformBox: "fill-box", transformOrigin: "center" } as const;

export function Figure({ who, pose = "down", legs = "stand", mood = "smile", tilt = 0, look, flip, delay = 0 }: FigureProps) {
  const uid = useId().replace(/:/g, "");
  const calm = useReducedMotion();
  const julia = who === "julia";
  const s = SKIN[who];
  const [armL, armR] = POSES[pose];
  const lx = look?.x ?? 0;
  const ly = look?.y ?? 0;
  const loop = (duration: number, extra = {}) => (calm ? {} : { duration, repeat: Infinity, ease: "easeInOut" as const, delay, ...extra });
  const shoulderL = julia ? 51 : 43;
  const shoulderR = 160 - shoulderL;
  const waist = julia ? 12 : 0;

  const arm = (a: Arm, side: "l" | "r") => {
    const waving = pose === "wave" && side === "r";
    const swing = pose === "walk";
    const forearm = (
      <>
        <path d={`M${a.el[0]},${a.el[1]} L${a.ha[0]},${a.ha[1]}`} stroke={s.base} strokeWidth={julia ? 10 : 12} strokeLinecap="round" />
        <circle cx={a.ha[0]} cy={a.ha[1]} r={julia ? 6 : 7} fill={s.base} />
      </>
    );
    return (
      <motion.g
        key={side}
        style={{ transformBox: "view-box", transformOrigin: `${a.sh[0]}px ${a.sh[1]}px` }}
        animate={swing && !calm ? { rotate: side === "l" ? [-16, 16, -16] : [16, -16, 16] } : undefined}
        transition={swing ? loop(1.1) : undefined}
      >
        <path d={`M${a.sh[0]},${a.sh[1]} L${a.el[0]},${a.el[1]}`} stroke="#19151b" strokeWidth={julia ? 20 : 23} strokeLinecap="round" />
        {waving ? (
          <motion.g
            style={{ transformBox: "view-box", transformOrigin: `${a.el[0]}px ${a.el[1]}px` }}
            animate={calm ? undefined : { rotate: [-14, 16, -14] }}
            transition={loop(0.9)}
          >
            {forearm}
          </motion.g>
        ) : forearm}
      </motion.g>
    );
  };

  const legPath = (x: number) => `M${x},214 L${x + 2},284 Q${x + 18},292 ${x + 38},284 L${x + 40},214 Z`;
  const legsEl =
    legs === "sit" ? (
      <g>
        <path d="M22,218 Q80,204 138,218 L152,262 Q80,278 8,262 Z" fill={`url(#${uid}p)`} />
        <path d="M8,262 Q80,278 152,262" stroke="#241019" strokeOpacity=".25" strokeWidth="2" fill="none" />
      </g>
    ) : (
      <g>
        {[0, 1].map((i) => (
          <motion.g
            key={i}
            style={{ transformBox: "view-box", transformOrigin: "80px 214px" }}
            animate={legs === "walk" && !calm ? { rotate: i ? [12, -12, 12] : [-12, 12, -12] } : undefined}
            transition={legs === "walk" ? loop(1.1) : undefined}
          >
            <path d={legPath(i ? 80 : 40)} fill={`url(#${uid}p)`} />
            <ellipse cx={i ? 101 : 60} cy="290" rx="18" ry="6" fill="#241019" />
          </motion.g>
        ))}
      </g>
    );

  const hairBack = julia ? (
    <motion.g style={{ transformBox: "view-box", transformOrigin: "80px 50px" }} animate={calm ? undefined : { rotate: [-1.6, 1.6, -1.6] }} transition={loop(5)}>
      <path d="M38,76 C30,30 62,16 82,16 C108,16 132,32 122,76 L128,196 Q126,210 112,206 Q80,214 48,206 Q32,210 32,196 Z" fill={`url(#${uid}h)`} />
    </motion.g>
  ) : null;

  const eye = (cx: number) => (
    <motion.g style={still} animate={calm ? undefined : { scaleY: [1, 1, 0.08, 1, 1] }} transition={loop(5, { times: [0, 0.9, 0.94, 0.98, 1] })}>
      <ellipse cx={cx} cy="74" rx="7" ry={julia ? 6 : 5.4} fill="#fffaf3" />
      <circle cx={cx + lx} cy={74 + ly} r={julia ? 4.4 : 4} fill={julia ? "#6ea5c8" : "#3b2216"} />
      <circle cx={cx + lx} cy={74 + ly} r="2" fill="#120a0a" />
      <circle cx={cx + lx + 1.4} cy={72.6 + ly} r="1.1" fill="#fff" />
      {julia && <path d={`M${cx - 7},72 Q${cx},66 ${cx + 7},72`} stroke="#6b4a2c" strokeWidth="1.6" fill="none" strokeLinecap="round" />}
    </motion.g>
  );

  const mouth =
    mood === "laugh" ? (
      <g>
        <path d="M65,93 Q80,116 95,93 Q80,98 65,93Z" fill="#4a1620" />
        <path d="M68,94 Q80,99 92,94 L91,97 Q80,101 69,97Z" fill="#fffaf3" />
      </g>
    ) : julia ? (
      <g>
        <path d={mood === "soft" ? "M68,96 Q74,91 80,93 Q86,91 92,96 Q80,100 68,96Z" : "M67,95 Q74,89 80,92 Q86,89 93,95 Q80,102 67,95Z"} fill="#cf6a72" />
        <path d={mood === "soft" ? "M68,96 Q80,104 92,96 Q80,101 68,96Z" : "M67,95 Q80,110 93,95 Q80,103 67,95Z"} fill="#b8545e" />
        <path d="M74,92.5 Q80,95 86,92.5" stroke="#fff" strokeOpacity=".5" strokeWidth="1.2" fill="none" />
      </g>
    ) : (
      <g>
        <path d={mood === "soft" ? "M70,96 Q80,100 90,96" : "M68,94 Q80,106 92,94"} stroke="#4a1f1f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        {/* bigode e cavanhaque */}
        <path d="M60,90 Q70,84 80,88 Q90,84 100,90 Q92,96 80,92 Q68,96 60,90Z" fill="#150d0d" />
        <path d="M70,106 Q80,118 90,106 Q80,112 70,106Z" fill="#150d0d" />
        <path d="M63,92 Q60,106 72,114 Q80,118 88,114 Q100,106 97,92" stroke="#150d0d" strokeOpacity=".35" strokeWidth="3" fill="none" />
      </g>
    );

  const hairFront = julia ? (
    <g>
      <path d="M40,78 C34,38 62,22 84,22 C108,22 126,40 120,78 C112,58 98,50 76,46 C62,52 48,62 40,78Z" fill={`url(#${uid}h)`} />
      <path d="M60,44 Q76,34 96,40" stroke="#f6dc9a" strokeOpacity=".7" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M46,100 Q42,150 46,196 M114,100 Q118,150 114,196" stroke="#c99a4c" strokeOpacity=".5" strokeWidth="2" fill="none" />
    </g>
  ) : (
    <g fill="#16100f">
      <path d="M43,70 C40,36 120,36 117,70 C108,52 52,52 43,70Z" />
      {[[48, 56, 12], [60, 40, 13], [76, 33, 14], [93, 36, 13], [106, 46, 13], [113, 60, 11], [44, 68, 9], [117, 70, 8], [70, 48, 10], [90, 48, 10]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} />
      ))}
      <path d="M58,36 Q74,28 92,34" stroke="#4b3a3a" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeOpacity=".7" />
    </g>
  );

  return (
    <g transform={flip ? "translate(160,0) scale(-1,1)" : undefined}>
      <defs>
        <radialGradient id={`${uid}f`} cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor={s.light} />
          <stop offset=".6" stopColor={s.base} />
          <stop offset="1" stopColor={s.shade} />
        </radialGradient>
        <linearGradient id={`${uid}h`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0cf7e" />
          <stop offset="1" stopColor="#c79a47" />
        </linearGradient>
        <linearGradient id={`${uid}t`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a2330" />
          <stop offset="1" stopColor="#120e14" />
        </linearGradient>
        <pattern id={`${uid}p`} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">
          <rect width="22" height="22" fill="#b3202b" />
          <rect width="11" height="22" fill="#14100f" fillOpacity=".78" />
          <rect width="22" height="11" fill="#14100f" fillOpacity=".62" />
          <rect x="9" width="2" height="22" fill="#fff" fillOpacity=".85" />
          <rect y="9" width="22" height="2" fill="#fff" fillOpacity=".85" />
        </pattern>
      </defs>
      <ellipse cx="80" cy="292" rx="62" ry="7" fill="#241019" fillOpacity=".22" />
      {hairBack}
      {legsEl}
      <motion.g animate={calm ? undefined : { y: [0, -1.6, 0] }} transition={loop(3.6)}>
        {/* tronco: camiseta preta oversized */}
        <path d={`M${shoulderL},130 Q80,118 ${shoulderR},130 L${shoulderR + 12 - waist},218 Q80,228 ${shoulderL - 12 + waist},218 Z`} fill={`url(#${uid}t)`} />
        <path d={`M${shoulderL - 12 + waist},218 Q80,228 ${shoulderR + 12 - waist},218`} stroke="#fff" strokeOpacity=".07" strokeWidth="3" fill="none" />
        {/* Homem-Aranha */}
        <g transform="translate(80,166)" stroke="#d9202c" strokeWidth="2.2" strokeLinecap="round" fill="none">
          <ellipse rx="4.4" ry="8" cy="3" fill="#d9202c" stroke="none" />
          <circle r="3.4" cy="-9" fill="#d9202c" stroke="none" />
          <path d="M-4,-2 L-15,-12 M-4,2 L-17,0 M-4,6 L-15,14 M-3,10 L-11,22 M4,-2 L15,-12 M4,2 L17,0 M4,6 L15,14 M3,10 L11,22" />
        </g>
        {/* pescoço */}
        <path d="M70,104 L70,126 Q80,132 90,126 L90,104Z" fill={s.shade} />
        <motion.g
          style={{ transformBox: "view-box", transformOrigin: "80px 112px" }}
          animate={calm ? undefined : { rotate: [tilt - 1.5, tilt + 1.5, tilt - 1.5] }}
          initial={{ rotate: tilt }}
          transition={loop(4.2)}
        >
          <circle cx="46" cy="80" r="6" fill={s.base} />
          <circle cx="114" cy="80" r="6" fill={s.base} />
          <path
            d={julia ? "M46,72 C46,40 114,40 114,72 C114,100 100,116 80,116 C60,116 46,100 46,72Z" : "M45,70 C45,38 115,38 115,70 C115,96 104,118 80,118 C56,118 45,96 45,70Z"}
            fill={`url(#${uid}f)`}
          />
          {julia && <><circle cx="58" cy="90" r="6" fill="#f08a8a" fillOpacity=".25" /><circle cx="102" cy="90" r="6" fill="#f08a8a" fillOpacity=".25" /></>}
          {hairFront}
          {/* sobrancelhas */}
          <path d={julia ? "M57,62 Q66,57 74,61 M86,61 Q94,57 103,62" : "M55,64 Q66,54 76,61 M84,61 Q94,54 105,64"} stroke={julia ? "#a47a3c" : "#120b0b"} strokeWidth={julia ? 2.6 : 5.2} fill="none" strokeLinecap="round" />
          {eye(66)}
          {eye(94)}
          <path d="M80,78 Q76,88 80,90 Q84,90 84,88" stroke={s.shade} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          {mouth}
        </motion.g>
        {arm(armL, "l")}
        {arm(armR, "r")}
      </motion.g>
    </g>
  );
}

export function YuriCharacter({ className, label = "Yuri", ...p }: Omit<FigureProps, "who"> & { className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 160 300" className={className} role="img" aria-label={label}>
      <Figure who="yuri" {...p} />
    </svg>
  );
}

export function JuliaCharacter({ className, label = "Júlia", ...p }: Omit<FigureProps, "who"> & { className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 160 300" className={className} role="img" aria-label={label}>
      <Figure who="julia" {...p} />
    </svg>
  );
}
