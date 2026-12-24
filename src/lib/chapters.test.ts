import { describe, expect, it } from "vitest";
import { elapsed, nextAnniversary } from "./dates";
import { parseMoney } from "./dreams/schemas";
import { isMediaPath, thumbPath } from "./media/paths";

const c = "aaaaaaaa-0000-4000-8000-000000000001";
const m = "bbbbbbbb-0000-4000-8000-000000000002";

describe("nextAnniversary", () => {
  it.each([
    ["2020-05-10", "2026-05-10", "2026-05-10", 6],
    ["2020-05-10", "2026-05-11", "2027-05-10", 7],
    ["2024-02-29", "2026-01-01", "2026-02-28", 2],
    ["2024-02-29", "2026-03-01", "2027-02-28", 3],
    ["2024-02-29", "2028-02-28", "2028-02-29", 4],
    ["2026-12-19", "2026-12-19", "2027-12-19", 1],
  ])("%s visto em %s", (date, today, next, years) => {
    expect(nextAnniversary(date, today)).toEqual({ date: next, years });
  });
});

describe("parseMoney", () => {
  it.each([["1.500,50", 1500.5], ["1500,5", 1500.5], ["1500.50", 1500.5], ["R$ 200", 200], ["1.500", 1500], ["abc", null], ["-5", null], ["1,2,3", null]])(
    "%s", (text, value) => expect(parseMoney(text)).toBe(value));
});

describe("isMediaPath", () => {
  it("aceita só a pasta exata do registro", () => {
    expect(isMediaPath(`${c}/memories/${m}/${c}.webp`, c, "memories", m)).toBe(true);
    expect(isMediaPath(`${c}/memories/${c}/${c}.webp`, c, "memories", m)).toBe(false);
    expect(isMediaPath(`${c}/memories/${m}/../${c}.webp`, c, "memories", m)).toBe(false);
    expect(isMediaPath(`${c}/memories/${m}/${c}.html`, c, "memories", m)).toBe(false);
  });
  it("deriva a versão pequena, menos para vídeos", () => {
    expect(thumbPath("a/b.webp")).toBe("a/b.p.webp");
    expect(thumbPath("a/b.mp4")).toBe("a/b.mp4");
  });
});

describe("elapsed", () => {
  it.each([
    ["2026-12-07", "2026-12-23", { years: 0, months: 0, days: 16 }],
    ["2025-03-10", "2026-12-23", { years: 1, months: 9, days: 13 }],
    ["2025-01-31", "2025-03-01", { years: 0, months: 1, days: 1 }],
    ["2020-05-10", "2026-05-10", { years: 0 + 6, months: 0, days: 0 }],
    ["2025-12-25", "2026-01-05", { years: 0, months: 0, days: 11 }],
    ["2026-12-23", "2026-12-20", { years: 0, months: 0, days: 0 }],
  ])("%s até %s", (from, to, expected) => expect(elapsed(from, to)).toEqual(expected));
});
