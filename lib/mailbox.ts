import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";
import fs from "fs";
import { getSecret } from "./auth";
import { dataDir, mailFile } from "./paths";
import { blobEnabled, mailPath, readJsonBlob, writeJsonBlob } from "./remote";

type StoredMail = { pass?: string };

async function key() {
  return createHash("sha256").update(await getSecret()).digest();
}

async function seal(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", await key(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, enc].map((part) => part.toString("base64url")).join(".");
}

async function open(sealed: string) {
  const [iv, tag, data] = sealed.split(".");
  if (!iv || !tag || !data) return "";
  try {
    const decipher = createDecipheriv("aes-256-gcm", await key(), Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}

async function readStored() {
  if (blobEnabled()) return readJsonBlob<StoredMail>(mailPath);
  if (!fs.existsSync(mailFile)) return null;
  return JSON.parse(fs.readFileSync(mailFile, "utf8")) as StoredMail;
}

async function writeStored(value: StoredMail) {
  if (blobEnabled()) {
    await writeJsonBlob(mailPath, value);
    return;
  }
  fs.mkdirSync(dataDir, { recursive: true });
  const tmp = `${mailFile}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value));
  fs.renameSync(tmp, mailFile);
}

export async function readMailPassword() {
  const stored = await readStored();
  if (!stored?.pass) return "";
  return open(stored.pass);
}

export async function writeMailPassword(password: string) {
  const pass = password ? await seal(password) : "";
  await writeStored({ pass });
}

export async function mailIsActive() {
  return Boolean(await readMailPassword());
}
