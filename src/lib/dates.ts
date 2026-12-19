export const DEFAULT_TIMEZONE = "America/Sao_Paulo";

/** Data de hoje (AAAA-MM-DD) no fuso informado. O servidor da Vercel roda em UTC. */
export function todayIn(timeZone = DEFAULT_TIMEZONE, now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Dias corridos entre duas datas sem horário (imune a horário de verão). */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function formatLongDate(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(`${date}T00:00:00Z`));
}

/** Próxima ocorrência anual (hoje inclusive) e quantos anos ela completa.
 *  Quem nasceu em 29/02 comemora em 28/02 nos anos comuns. */
export function nextAnniversary(date: string, today: string): { date: string; years: number } {
  const [year, month, day] = date.split("-").map(Number);
  const on = (y: number) => {
    const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    const d = month === 2 && day === 29 && !leap ? 28 : day;
    return `${String(y).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  };
  let y = Math.max(Number(today.slice(0, 4)), year);
  if (on(y) < today || y === year) y += 1;
  return { date: on(y), years: y - year };
}

export function formatDayMonth(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" })
    .format(new Date(`${date}T00:00:00Z`));
}
