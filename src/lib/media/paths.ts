export const BUCKET = "mundinho";
export type MediaArea = "couple" | "memories" | "dreams" | "places" | "letters" | "capsules";

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
export const isUuid = (value: unknown): value is string =>
  typeof value === "string" && new RegExp(`^${UUID}$`).test(value);

/** O servidor só aceita registrar arquivos da pasta exata do registro. */
export function isMediaPath(path: string, coupleId: string, area: MediaArea, recordId: string) {
  const folder = `${coupleId}/${area}/${recordId}/`;
  return path.startsWith(folder) && new RegExp(`^${UUID}\\.(webp|jpg|gif|mp4|webm|mov)$`).test(path.slice(folder.length));
}

/** Cada foto tem uma versão pequena ao lado: `abc.webp` e `abc.p.webp`. */
export const thumbPath = (path: string) => path.replace(/\.(webp|jpg)$/, ".p.$1");
export const withThumbs = (paths: string[]) => [...new Set(paths.flatMap((p) => [p, thumbPath(p)]))];
