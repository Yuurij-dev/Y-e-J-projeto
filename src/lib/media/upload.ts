import { createUploadClient } from "@/lib/supabase/browser";
import { BUCKET, thumbPath, type MediaArea } from "./paths";

const MAX_BYTES = 50 * 1024 * 1024;
const VIDEO_EXTENSIONS: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };
export const IMAGE_ACCEPT = "image/*";
export const MEDIA_ACCEPT = `image/*,${Object.keys(VIDEO_EXTENSIONS).join(",")}`;

export type UploadedMedia = {
  path: string; mediaType: "image" | "video"; mimeType: string; size: number; width?: number; height?: number;
};

export class MediaError extends Error {}

export function checkFile(file: File): string | null {
  if (!file.type.startsWith("image/") && !VIDEO_EXTENSIONS[file.type]) return `${file.name}: use fotos ou vídeos MP4, WebM ou MOV.`;
  if (!file.type.startsWith("image/") && file.size > MAX_BYTES) return `${file.name}: o vídeo passa de 50 MB.`;
  return null;
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

async function resize(bitmap: ImageBitmap, max: number) {
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d")!;
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  let blob = await toBlob(canvas, "image/webp", 0.84);
  if (blob?.type !== "image/webp") {
    // O Safari não gera WebP. JPEG não tem transparência: fundo da cor do papel.
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = "#f5ebdd";
    context.fillRect(0, 0, canvas.width, canvas.height);
    blob = await toBlob(canvas, "image/jpeg", 0.86);
  }
  if (!blob) throw new MediaError("Não foi possível preparar a foto.");
  return { blob, width: canvas.width, height: canvas.height };
}

/** Reduz, remove os metadados (inclusive a localização do GPS) e envia. */
export async function uploadMedia(file: File, coupleId: string, area: MediaArea, recordId: string): Promise<UploadedMedia> {
  const problem = checkFile(file);
  if (problem) throw new MediaError(problem);
  const bucket = createUploadClient().storage.from(BUCKET);
  const base = `${coupleId}/${area}/${recordId}/${crypto.randomUUID()}`;
  const send = async (path: string, body: Blob) => {
    const { error } = await bucket.upload(path, body, { contentType: body.type, cacheControl: "31536000" });
    if (error) throw new MediaError(`${file.name}: o envio falhou. Verifique a conexão e tente de novo.`);
  };

  if (!file.type.startsWith("image/")) {
    const path = `${base}.${VIDEO_EXTENSIONS[file.type]}`;
    await send(path, file);
    return { path, mediaType: "video", mimeType: file.type, size: file.size };
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new MediaError(`${file.name}: este navegador não abre esse formato. Converta para JPG e tente de novo.`);
  }
  try {
    // GIFs seguem como estão, para não perder a animação.
    if (file.type === "image/gif" && file.size <= MAX_BYTES) {
      await send(`${base}.gif`, file);
      return { path: `${base}.gif`, mediaType: "image", mimeType: file.type, size: file.size, width: bitmap.width, height: bitmap.height };
    }
    const full = await resize(bitmap, 2200);
    const path = `${base}.${full.blob.type === "image/webp" ? "webp" : "jpg"}`;
    const thumb = await resize(bitmap, 720);
    await Promise.all([send(path, full.blob), send(thumbPath(path), thumb.blob)]);
    return { path, mediaType: "image", mimeType: full.blob.type, size: full.blob.size, width: full.width, height: full.height };
  } finally {
    bitmap.close();
  }
}

/** Envia em sequência; as que falham são devolvidas sem interromper as demais. */
export async function uploadAll(files: File[], coupleId: string, area: MediaArea, recordId: string, onProgress?: (done: number) => void) {
  const uploaded: UploadedMedia[] = [];
  const failures: { file: File; message: string }[] = [];
  for (const [index, file] of files.entries()) {
    try {
      uploaded.push(await uploadMedia(file, coupleId, area, recordId));
    } catch (error) {
      failures.push({ file, message: error instanceof MediaError ? error.message : `${file.name}: o envio falhou.` });
    }
    onProgress?.(index + 1);
  }
  return { uploaded, failures };
}
