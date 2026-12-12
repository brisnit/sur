/**
 * Client-side image preparation for community uploads.
 *
 * Re-encoding through a canvas drops ALL metadata (EXIF, GPS coordinates, camera serials, XMP).
 * Production does the same server-side as a second line of defence before anything is stored.
 */
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export type PreparedImage = { dataUrl: string; width: number; height: number; originalBytes: number; bytes: number; hadMetadata: boolean };

export class UploadError extends Error {}

/** Cheap check for an EXIF/XMP segment so we can tell the member what we removed. */
async function hasMetadata(file: File) {
  const head = new Uint8Array(await file.slice(0, 128 * 1024).arrayBuffer());
  const text = new TextDecoder("latin1").decode(head);
  return text.includes("Exif") || text.includes("GPS") || text.includes("http://ns.adobe.com/xap");
}

export async function prepareImage(file: File, maxEdge = 1280, quality = 0.8): Promise<PreparedImage> {
  if (!ACCEPTED_TYPES.includes(file.type)) throw new UploadError("Use a JPG, PNG or WebP photo.");
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("That file is over 15 MB. Try a smaller export.");
  const hadMetadata = await hasMetadata(file);
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new UploadError("We couldn't read that image.");
  });
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new UploadError("Your browser couldn't process that image.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  return { dataUrl, width, height, originalBytes: file.size, bytes: Math.round((dataUrl.length * 3) / 4), hadMetadata };
}
