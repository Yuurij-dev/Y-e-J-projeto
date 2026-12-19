import { describe, expect, it } from "vitest";
import { daysBetween, formatLongDate, todayIn } from "./dates";

describe("datas", () => {
  it("usa o dia local, não o dia em UTC", () => {
    expect(todayIn("America/Sao_Paulo", new Date("2026-01-01T01:30:00Z"))).toBe("2025-12-31");
  });
  it("conta dias corridos, inclusive em ano bissexto", () => {
    expect(daysBetween("2024-02-28", "2024-03-01")).toBe(2);
    expect(daysBetween("2026-05-05", "2026-05-05")).toBe(0);
  });
  it("não desloca o dia ao formatar", () => {
    expect(formatLongDate("2024-02-29")).toBe("29 de fevereiro de 2024");
  });
});
