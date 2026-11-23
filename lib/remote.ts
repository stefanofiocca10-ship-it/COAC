import { del, get, issueSignedToken, presignUrl, put, type IssuedSignedToken } from "@vercel/blob";

export const contentPath = "coac/content.json";
export const adminPath = "coac/admin.json";
export const secretPath = "coac/secret.txt";
export const mailPath = "coac/mail.json";

export function blobEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

export function blobAccess(): "private" | "public" {
  return process.env.BLOB_ACCESS === "public" ? "public" : "private";
}

async function readBody(pathname: string) {
  const result = await get(pathname, { access: blobAccess(), useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const reader = result.stream.getReader();
  const chunks: Uint8Array[] = [];
  for (;;) {
    const step = await reader.read();
    if (step.done) break;
    if (step.value) chunks.push(step.value);
  }
  return Buffer.concat(chunks);
}

export async function readJsonBlob<T>(pathname: string): Promise<T | null> {
  const body = await readBody(pathname);
  if (!body) return null;
  return JSON.parse(body.toString("utf8")) as T;
}

export async function writeJsonBlob(pathname: string, value: unknown) {
  await put(pathname, JSON.stringify(value, null, 2), {
    access: blobAccess(),
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export async function readSecretBlob() {
  const body = await readBody(secretPath);
  const text = body?.toString("utf8").trim();
  return text || null;
}

export async function writeSecretBlob(secret: string, overwrite: boolean) {
  await put(secretPath, secret, {
    access: blobAccess(),
    allowOverwrite: overwrite,
    addRandomSuffix: false,
    contentType: "text/plain",
    cacheControlMaxAge: 60,
  });
}

export async function removeBlob(pathname: string) {
  if (!pathname) return;
  try {
    await del(pathname);
  } catch {
    /* il contenuto è già aggiornato */
  }
}

let tokenCache: IssuedSignedToken | null = null;

async function signingToken() {
  const now = Date.now();
  if (tokenCache && tokenCache.validUntil > now + 60_000) return tokenCache;
  tokenCache = await issueSignedToken({
    pathname: "*",
    operations: ["get"],
    validUntil: now + 60 * 60 * 1000,
  });
  return tokenCache;
}

export async function signedGetUrl(pathname: string) {
  const token = await signingToken();
  const signed = await presignUrl(token, {
    access: "private",
    operation: "get",
    pathname,
    validUntil: token.validUntil,
  });
  return signed.presignedUrl;
}
