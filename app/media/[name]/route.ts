import fs from "fs";
import path from "path";
import { Readable } from "stream";
import { safeBaseName, uploadDir } from "@/lib/paths";

export const runtime = "nodejs";

function typeOf(name: string) {
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".webm")) return "video/webm";
  if (lower.endsWith(".mp4")) return "video/mp4";
  return "image/jpeg";
}

export async function GET(request: Request, context: { params: Promise<{ name: string }> }) {
  const { name } = await context.params;
  let file: string;
  try {
    file = safeBaseName(name);
  } catch {
    return new Response("Non trovato", { status: 404 });
  }
  const full = path.resolve(uploadDir, file);
  const root = path.resolve(uploadDir) + path.sep;
  if (!full.startsWith(root) || !fs.existsSync(full)) {
    return new Response("Non trovato", { status: 404 });
  }
  const stat = fs.statSync(full);
  const type = typeOf(file);
  const range = request.headers.get("range");
  if (range && type.startsWith("video")) {
    const match = /bytes=(\d+)-(\d*)/.exec(range);
    if (!match) return new Response("Intervallo non valido", { status: 416 });
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : Math.min(start + 1024 * 1024 - 1, stat.size - 1);
    if (start >= stat.size || end >= stat.size || start > end) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${stat.size}` } });
    }
    const stream = fs.createReadStream(full, { start, end });
    return new Response(Readable.toWeb(stream) as ReadableStream, {
      status: 206,
      headers: {
        "Content-Type": type,
        "Content-Length": String(end - start + 1),
        "Content-Range": `bytes ${start}-${end}/${stat.size}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }
  const stream = fs.createReadStream(full);
  return new Response(Readable.toWeb(stream) as ReadableStream, {
    headers: {
      "Content-Type": type,
      "Content-Length": String(stat.size),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
