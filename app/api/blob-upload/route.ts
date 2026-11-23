import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

function rulesFor(pathname: string) {
  const lower = pathname.toLowerCase();
  if (lower.includes("..")) throw new Error("Percorso non consentito.");
  if (pathname.startsWith("coac/docs/")) {
    return {
      allowedContentTypes: ["application/pdf"],
      maximumSizeInBytes: 20 * 1024 * 1024,
    };
  }
  if (!pathname.startsWith("coac/media/")) throw new Error("Percorso non consentito.");
  if (lower.includes(".mp4") || lower.includes(".webm")) {
    return {
      allowedContentTypes: ["video/mp4", "video/webm"],
      maximumSizeInBytes: 80 * 1024 * 1024,
    };
  }
  return {
    allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
    maximumSizeInBytes: 30 * 1024 * 1024,
  };
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Accesso richiesto." }, { status: 401 });
  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => ({
        ...rulesFor(pathname),
        addRandomSuffix: true,
        allowOverwrite: false,
      }),
    });
    return NextResponse.json(json);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Caricamento non riuscito.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
