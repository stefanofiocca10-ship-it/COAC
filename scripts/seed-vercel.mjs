import fs from "fs";
import path from "path";
import { get, put } from "@vercel/blob";

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const mark = line.indexOf("=");
    if (mark < 1) continue;
    const key = line.slice(0, mark).trim();
    let value = line.slice(mark + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv(path.join(path.resolve(import.meta.dirname, ".."), "sito", ".env.local"));
loadEnv(path.join(path.resolve(import.meta.dirname, ".."), ".env.local"));
loadEnv(".env.local");
loadEnv(".env");

const access = process.env.BLOB_ACCESS === "public" ? "public" : "private";
const root = path.resolve(import.meta.dirname, "..");
const uploadDir = path.join(root, "contenuti", "uploads");
const contentFile = path.join(root, "contenuti", "content.json");

const blobReady = process.env.BLOB_READ_WRITE_TOKEN || (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN);
if (!blobReady) {
  console.error("Manca il collegamento al deposito. Eseguite: npx vercel env pull .env.local");
  process.exit(1);
}

const initial = process.argv.includes("--iniziale");
let alreadyThere = false;
try {
  const existing = await get("coac/content.json", { access, useCache: false });
  alreadyThere = Boolean(existing && existing.statusCode === 200 && existing.stream);
} catch {
  alreadyThere = false;
}
if (alreadyThere && !initial) {
  console.log("Testi, avvisi, foto e messaggi degli amministratori sono già nel deposito.");
  console.log("Non li sovrascrivo. Un aggiornamento del sito non tocca questi contenuti.");
  process.exit(0);
}

if (!fs.existsSync(contentFile)) {
  console.error("Manca contenuti/content.json. Avviate il sito in locale almeno una volta.");
  process.exit(1);
}

const typeOf = (name) => {
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".webm")) return "video/webm";
  if (lower.endsWith(".mp4")) return "video/mp4";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
};

const sent = new Map();

async function sendFile(folder, name) {
  if (sent.has(name)) return sent.get(name);
  const full = path.join(uploadDir, name);
  if (!fs.existsSync(full)) {
    console.warn("manca", name);
    return null;
  }
  const bytes = fs.readFileSync(full);
  const pathname = `${folder}/${name}`;
  process.stdout.write(`carico ${name} (${(bytes.length / (1024 * 1024)).toFixed(1)} MB)... `);
  const blob = await put(pathname, bytes, {
    access,
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: typeOf(name),
    multipart: bytes.length > 4 * 1024 * 1024,
    cacheControlMaxAge: 60 * 60 * 24 * 30,
  });
  console.log("ok");
  const stored = { remotePath: blob.pathname, remoteUrl: blob.url };
  sent.set(name, stored);
  return stored;
}

const content = JSON.parse(fs.readFileSync(contentFile, "utf8"));
for (const item of content.media ?? []) {
  const stored = await sendFile("coac/media", item.file);
  if (!stored) continue;
  item.remotePath = stored.remotePath;
  item.remoteUrl = stored.remoteUrl;
  delete item.displayUrl;
}
for (const item of content.documents ?? []) {
  const stored = await sendFile("coac/docs", item.file);
  if (!stored) continue;
  item.remotePath = stored.remotePath;
  item.remoteUrl = stored.remoteUrl;
  delete item.displayUrl;
}

await put("coac/content.json", JSON.stringify(content, null, 2), {
  access,
  allowOverwrite: true,
  addRandomSuffix: false,
  contentType: "application/json",
  cacheControlMaxAge: 60,
});
console.log("contenuti salvati");

const adminFile = path.join(root, "contenuti", "admin.json");
if (fs.existsSync(adminFile)) {
  await put("coac/admin.json", fs.readFileSync(adminFile), {
    access,
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
  console.log("accesso salvato");
}

const secretFile = path.join(root, "contenuti", "secret.key");
if (fs.existsSync(secretFile)) {
  await put("coac/secret.txt", fs.readFileSync(secretFile, "utf8").trim(), {
    access,
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "text/plain",
    cacheControlMaxAge: 60,
  });
  console.log("chiave di sessione salvata");
}

console.log("deposito pronto");
