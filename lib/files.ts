import fs from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { safeBaseName, uploadDir } from "./paths";
import { blobEnabled, removeBlob } from "./remote";

export function mediaUrl(item: { file: string; displayUrl?: string }) {
  if (item.displayUrl) return item.displayUrl;
  return `/media/${encodeURIComponent(item.file)}`;
}

export function fileReady(item: { file: string; remotePath?: string }) {
  if (blobEnabled()) return Boolean(item.remotePath);
  try {
    const full = path.join(uploadDir, safeBaseName(item.file));
    return fs.existsSync(full) && fs.statSync(full).size > 0;
  } catch {
    return false;
  }
}

type Kind = "image" | "video" | "pdf";

export function sniff(buffer: Buffer): Kind | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image";
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer.toString("ascii", 1, 4) === "PNG") return "image";
  if (buffer.length >= 6 && (buffer.toString("ascii", 0, 6) === "GIF87a" || buffer.toString("ascii", 0, 6) === "GIF89a")) {
    return "image";
  }
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
    return "image";
  }
  if (buffer.length >= 5 && buffer.toString("ascii", 0, 5) === "%PDF-") return "pdf";
  if (buffer.length >= 12 && buffer.toString("ascii", 4, 8) === "ftyp") return "video";
  if (buffer.length >= 4 && buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
    return "video";
  }
  return null;
}

export async function saveUpload(file: File, kind: Kind) {
  if (blobEnabled()) {
    throw new Error("Ricaricate la pagina: da qui i file partono direttamente dal browser.");
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const detected = sniff(bytes.subarray(0, 64));
  if (detected !== kind) {
    throw new Error(
      kind === "pdf"
        ? "Il file deve essere un PDF."
        : kind === "video"
          ? "Il video deve essere un file MP4 o WebM."
          : "L’immagine deve essere JPG, PNG o WebP.",
    );
  }
  const limit = kind === "video" ? 80 * 1024 * 1024 : kind === "pdf" ? 20 * 1024 * 1024 : 30 * 1024 * 1024;
  if (bytes.length > limit) {
    const mb = Math.round(limit / (1024 * 1024));
    throw new Error(`Il file è troppo grande. Il massimo è ${mb} MB.`);
  }
  fs.mkdirSync(uploadDir, { recursive: true });
  const ext = kind === "pdf" ? "pdf" : kind === "video" ? (bytes[0] === 0x1a ? "webm" : "mp4") : "jpg";
  let stored: Buffer = bytes;
  let finalExt = ext;
  if (kind === "image") {
    const sharp = (await import("sharp")).default;
    stored = Buffer.from(
      await sharp(bytes)
        .rotate()
        .resize({ width: 4096, height: 4096, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 93, mozjpeg: true, chromaSubsampling: "4:4:4" })
        .toBuffer(),
    );
    finalExt = "jpg";
  }
  const name = `${Date.now()}-${randomBytes(4).toString("hex")}.${finalExt}`;
  fs.writeFileSync(path.join(uploadDir, name), stored);
  return { name, originalName: safeBaseName(file.name || `file.${finalExt}`) };
}

export function removeUpload(file: string) {
  try {
    const full = path.join(uploadDir, safeBaseName(file));
    if (fs.existsSync(full)) fs.unlinkSync(full);
  } catch {
    /* il contenuto si aggiorna comunque */
  }
}

export async function removeStored(file: string, remotePath?: string) {
  if (!blobEnabled() && file) removeUpload(file);
  if (blobEnabled() && remotePath) await removeBlob(remotePath);
}
