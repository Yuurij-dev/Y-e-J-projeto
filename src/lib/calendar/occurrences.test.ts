import { describe, expect, it } from "vitest";
import { addDays, isMonth, monthGrid, occurrencesBetween, onYear, shiftMonth, type Source } from "./occurrences";

const base: Source = { key: "a", title: "Teste", date: "2024-02-29", category: "event", yearly: true };

describe("onYear", () => {
  it("leva 29/02 para 28/02 nos anos comuns", () => {
    expect(onYear("2024-02-29", 2025)).toBe("2025-02-28");
    expect(onYear("2024-02-29", 2028)).toBe("2028-02-29");
  });
});

describe("occurrencesBetween", () => {
  it("não repete datas que não são anuais", () => {
    const once: Source = { ...base, yearly: false };
    expect(occurrencesBetween([once], "2025-01-01", "2025-12-31")).toHaveLength(0);
    expect(occurrencesBetween([once], "2024-01-01", "2024-12-31")).toHaveLength(1);
  });
  it("repete a cada ano, só a partir do ano de origem, e conta os anos", () => {
    expect(occurrencesBetween([base], "2023-01-01", "2023-12-31")).toHaveLength(0);
    const [next] = occurrencesBetween([base], "2026-02-01", "2026-02-28");
    expect(next.date).toBe("2026-02-28");
    expect(next.note).toBe("2 anos");
  });
  it("mostra datas de vários dias que cruzam a virada do mês e do ano", () => {
    const trip: Source = { key: "t", title: "Viagem", date: "2025-12-28", endDate: "2026-01-03", category: "trip", yearly: false };
    expect(occurrencesBetween([trip], "2026-01-01", "2026-01-31")).toHaveLength(1);
    expect(occurrencesBetween([trip], "2026-02-01", "2026-02-28")).toHaveLength(0);
    const yearly = { ...trip, yearly: true };
    expect(occurrencesBetween([yearly], "2027-01-01", "2027-01-31")[0].date).toBe("2026-12-28");
  });
  it("ordena por dia", () => {
    const list = occurrencesBetween([{ ...base, key: "b", date: "2025-05-10", yearly: false }, { ...base, key: "c", date: "2025-03-01", yearly: false }], "2025-01-01", "2025-12-31");
    expect(list.map((o) => o.date)).toEqual(["2025-03-01", "2025-05-10"]);
  });
});

describe("monthGrid", () => {
  it("alinha o dia 1 ao dia da semana e completa as semanas", () => {
    const { days, first, last } = monthGrid("2026-02");
    expect(first).toBe("2026-02-01");
    expect(last).toBe("2026-02-28");
    expect(days.length % 7).toBe(0);
    expect(days.indexOf("2026-02-01")).toBe(0); // 1º de fevereiro de 2026 é domingo
    expect(monthGrid("2024-02").last).toBe("2024-02-29");
  });
});

describe("meses", () => {
  it("valida e navega entre meses", () => {
    expect(isMonth("2026-12")).toBe(true);
    expect(isMonth("2026-13")).toBe(false);
    expect(isMonth("26-1")).toBe(false);
    expect(isMonth(undefined)).toBe(false);
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
  });
});
