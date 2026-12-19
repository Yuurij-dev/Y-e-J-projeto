import type { EventCategory } from "@/config/labels";

/** Uma data que aparece no calendário, já posicionada num dia certo. */
export type Occurrence = {
  key: string;
  title: string;
  date: string;
  endDate: string | null;
  category: EventCategory;
  /** Id de special_dates, quando a data pode ser editada. */
  id: string | null;
  /** Descrição, número de anos completados ou nome do que originou a data. */
  note: string | null;
};

export type Source = {
  key: string; title: string; date: string; endDate?: string | null; category: EventCategory;
  yearly: boolean; id?: string | null; note?: string | null;
};

const pad = (n: number, size = 2) => String(n).padStart(size, "0");
const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** A data no ano pedido. Quem é de 29/02 comemora em 28/02 nos anos comuns. */
export function onYear(date: string, year: number): string {
  const [, month, day] = date.split("-").map(Number);
  const d = month === 2 && day === 29 && !isLeap(year) ? 28 : day;
  return `${pad(year, 4)}-${pad(month)}-${pad(d)}`;
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Todas as ocorrências que tocam o intervalo [from, to] (datas inclusivas). */
export function occurrencesBetween(sources: Source[], from: string, to: string): Occurrence[] {
  const out: Occurrence[] = [];
  for (const s of sources) {
    const startYear = Number(s.date.slice(0, 4));
    const span = s.endDate ? Math.round((Date.parse(s.endDate) - Date.parse(s.date)) / 86_400_000) : 0;
    const years = s.yearly
      // Uma data que começa em dezembro pode terminar já no ano seguinte.
      ? Array.from({ length: Number(to.slice(0, 4)) - Number(from.slice(0, 4)) + 2 }, (_, i) => Number(from.slice(0, 4)) - 1 + i)
          .filter((y) => y >= startYear)
      : [startYear];
    for (const y of years) {
      const date = s.yearly ? onYear(s.date, y) : s.date;
      const endDate = span > 0 ? addDays(date, span) : null;
      if ((endDate ?? date) < from || date > to) continue;
      const age = s.yearly && y > startYear ? y - startYear : null;
      out.push({
        key: `${s.key}:${date}`, title: s.title, date, endDate, category: s.category, id: s.id ?? null,
        note: age ? `${age} ${age === 1 ? "ano" : "anos"}${s.note ? `. ${s.note}` : ""}` : (s.note ?? null),
      });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title, "pt-BR"));
}

/** O mês `AAAA-MM` em um intervalo de datas e na grade de semanas (domingo a sábado). */
export function monthGrid(month: string): { days: (string | null)[]; first: string; last: string } {
  const [y, m] = month.split("-").map(Number);
  const first = `${pad(y, 4)}-${pad(m)}-01`;
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const last = `${pad(y, 4)}-${pad(m)}-${pad(count)}`;
  const lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= count; d++) days.push(`${pad(y, 4)}-${pad(m)}-${pad(d)}`);
  while (days.length % 7) days.push(null);
  return { days, first, last };
}

export const isMonth = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value >= "1900-01" && value <= "2999-12";

export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}`;
}
