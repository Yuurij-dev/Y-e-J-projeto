"use client";

import { useId, useMemo, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { ActionForm } from "@/components/form/action-form";
import { NativeSelect } from "@/components/form/field";
import { Divider } from "@/components/ornaments";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { dateBudgets, dateCategories, dateDurations, dateSettings } from "@/config/labels";
import { planDate } from "@/lib/encontros/actions";
import type { DateIdea } from "@/lib/encontros/types";

const SPIN_MS = 4200;
const MAX_SEGMENTS = 8;

/** Sorteio sem viés de módulo, com o gerador do navegador. */
function randomBelow(n: number) {
  const limit = Math.floor(0x1_0000_0000 / n) * n;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer); while (buffer[0] >= limit);
  return buffer[0] % n;
}

const polar = (angle: number, r: number) => [Math.sin((angle * Math.PI) / 180) * r, -Math.cos((angle * Math.PI) / 180) * r];
function slice(from: number, to: number) {
  const [x1, y1] = polar(from, 96), [x2, y2] = polar(to, 96);
  return `M0 0L${x1.toFixed(2)} ${y1.toFixed(2)}A96 96 0 ${to - from > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z`;
}

type Filters = { budget: string; setting: string; category: string; duration: string };
const any = (label: string) => ({ "": label });

export function Roulette({ ideas }: { ideas: DateIdea[] }) {
  const id = useId();
  const still = useReducedMotion();
  const wheel = useRef<SVGGElement>(null);
  const turned = useRef(0);
  const [filters, setFilters] = useState<Filters>({ budget: "", setting: "", category: "", duration: "" });
  const [segments, setSegments] = useState<number>(MAX_SEGMENTS);
  const [result, setResult] = useState<DateIdea | null>(null);
  const [spinning, setSpinning] = useState(false);

  const pool = useMemo(() => ideas.filter((i) =>
    (!filters.budget || i.budget === filters.budget) && (!filters.setting || i.setting === filters.setting) &&
    (!filters.category || i.category === filters.category) && (!filters.duration || i.duration === filters.duration)), [ideas, filters]);

  const set = (key: keyof Filters) => (e: React.ChangeEvent<HTMLSelectElement>) => { setFilters((f) => ({ ...f, [key]: e.target.value })); setResult(null); };

  const spin = () => {
    if (pool.length === 0 || spinning) return;
    const previous = result;
    setResult(null);
    // Não repete o resultado anterior quando há outra opção.
    const options = pool.length > 1 ? pool.filter((i) => i !== previous) : pool;
    const pick = options[randomBelow(options.length)];
    const count = Math.min(MAX_SEGMENTS, Math.max(2, pool.length));
    setSegments(count);
    const index = randomBelow(count);
    const size = 360 / count;
    // O ponteiro fica no topo: a roda gira até o meio da fatia sorteada ficar embaixo dele.
    const target = turned.current - (turned.current % 360) + 360 * 5 + (360 - (index + 0.5) * size);
    turned.current = target;
    const land = () => { setResult(pick); setSpinning(false); };
    if (still || !wheel.current) {
      wheel.current?.setAttribute("transform", `rotate(${target % 360})`);
      return land();
    }
    setSpinning(true);
    animate(wheel.current, { rotate: target }, { duration: SPIN_MS / 1000, ease: [0.12, 0.7, 0.1, 1], onComplete: land });
  };

  const size = 360 / segments;
  return (
    <section aria-labelledby={`${id}-titulo`} className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:items-center">
      <div className="mx-auto w-full max-w-[22rem]">
        <svg viewBox="-104 -112 208 216" role="img" aria-label="Roleta de encontros" className="w-full drop-shadow-xl">
          <circle r="102" fill="#8c6a3a" />
          <circle r="99" fill="#d6b779" />
          <g ref={wheel} style={{ transformOrigin: "0 0", transformBox: "view-box" }}>
            {Array.from({ length: segments }, (_, i) => (
              <path key={i} d={slice(i * size, (i + 1) * size)} fill={i % 2 ? "#702d3d" : "#401c2b"} stroke="#d6b779" strokeWidth="1.2" />
            ))}
            {Array.from({ length: segments }, (_, i) => {
              const [x, y] = polar((i + 0.5) * size, 66);
              return <path key={i} d="M0-7L4 0L0 7L-4 0Z" transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(i + 0.5) * size})`} fill="#d6b779" />;
            })}
          </g>
          <circle r="16" fill="#241019" stroke="#d6b779" strokeWidth="2" />
          <path d="M0-9C1-3 3-1 9 0C3 1 1 3 0 9C-1 3-3 1-9 0C-3-1-1-3 0-9Z" fill="#d6b779" />
          <path d="M-9-108L9-108L0-90Z" fill="#241019" stroke="#d6b779" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>

      <div className="min-w-0">
        <h2 id={`${id}-titulo`} className="font-title text-2xl text-wine">Hoje, o que vamos fazer?</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {([
            ["category", "Tipo", { ...any("Qualquer"), ...dateCategories }],
            ["budget", "Quanto gastar", { ...any("Qualquer"), ...dateBudgets }],
            ["setting", "Onde", { ...any("Qualquer"), ...dateSettings }],
            ["duration", "Quanto tempo", { ...any("Qualquer"), ...dateDurations }],
          ] as const).map(([key, label, options]) => (
            <label key={key} className="grid gap-1 text-sm">{label}
              <NativeSelect options={options} value={filters[key]} onChange={set(key)} disabled={spinning} />
            </label>
          ))}
        </div>
        <p className="mt-3 text-sm" aria-live="polite">
          {pool.length === 0 ? "Nenhuma ideia combina com esses filtros. Afrouxe um deles ou escreva uma ideia nova." : `${pool.length} ${pool.length === 1 ? "ideia combina" : "ideias combinam"} com a escolha.`}
        </p>
        <div className="mt-4">
          <Button size="lg" onClick={spin} disabled={pool.length === 0 || spinning}>
            {spinning ? "Girando…" : result ? "Girar de novo" : "Girar a roleta"}
          </Button>
        </div>

        <div aria-live="polite" className="mt-8">
          {result && <ResultCard idea={result} />}
        </div>
      </div>
    </section>
  );
}

function ResultCard({ idea }: { idea: DateIdea }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="frame-ink relative p-1 [--frame:28px]">
      <div className="px-3 py-4 text-center">
        <p className="font-script text-2xl text-bordeaux">Hoje vai ser</p>
        <h3 className="mt-1 font-phrase text-3xl leading-tight text-balance break-words text-wine sm:text-4xl">{idea.title}</h3>
        {idea.description && <p className="mx-auto mt-3 max-w-prose leading-relaxed break-words">{idea.description}</p>}
        <Divider className="my-4" />
        <p className="text-sm">
          {[dateCategories[idea.category], dateBudgets[idea.budget], dateSettings[idea.setting], dateDurations[idea.duration]].join(", ")}
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button size="lg" variant="outline" className="mt-4" />}>Planejar este encontro</DialogTrigger>
          <DialogContent className="paper max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 text-base sm:max-w-lg sm:p-8">
            <DialogTitle className="pr-8 font-title text-2xl leading-snug break-words text-wine">{idea.title}</DialogTitle>
            <ActionForm schema="planSchema" success="toast" submit="Guardar como planejado" pending="Guardando…"
              action={planDate.bind(null, { title: idea.title, ideaId: idea.id })} onDone={() => setOpen(false)}
              fields={[{ name: "plannedFor", label: "Para quando (opcional)", type: "date", hint: "Com a data, ele aparece também no calendário." }]} />
          </DialogContent>
        </Dialog>
      </div>
    </article>
  );
}
