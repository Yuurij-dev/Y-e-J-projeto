const BASE = "http://interno.invalid";

/** Aceita apenas caminhos deste site, evitando redirecionamento aberto. */
export function safeNext(value: unknown, fallback = "/cantinho"): string {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  try {
    const url = new URL(value, BASE);
    if (url.origin !== BASE || url.pathname.startsWith("//")) return fallback;
    return url.pathname + url.search;
  } catch {
    return fallback;
  }
}

export function withNext(path: string, next: string) {
  return next === "/cantinho" ? path : `${path}?next=${encodeURIComponent(next)}`;
}
