import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("aceita caminhos internos", () => {
    expect(safeNext("/historia/abc")).toBe("/historia/abc");
    expect(safeNext("/ajustes?x=1")).toBe("/ajustes?x=1");
  });
  it.each(["https://mau.com", "//mau.com", "/\\mau.com", "/\t/mau.com", "/..//mau.com", "javascript:alert(1)", "", null, ["/a"]])(
    "recusa %j", (value) => expect(safeNext(value)).toBe("/cantinho"),
  );
});
