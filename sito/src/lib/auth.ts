import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AdminAccount } from "./types";
import { adminFile, dataDir, secretFile } from "./paths";
import { adminPath, blobEnabled, readJsonBlob, readSecretBlob, writeJsonBlob, writeSecretBlob } from "./remote";

const scrypt = promisify(scryptCb);
const COOKIE = "coac_session";
const SESSION_MS = 1000 * 60 * 60 * 8;

const attempts = new Map<string, { count: number; resetAt: number }>();

function ensureDataDir() {
  fs.mkdirSync(dataDir, { recursive: true });
}

let secretMemo = "";

export async function getSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (secretMemo) return secretMemo;
  if (blobEnabled()) {
    const existing = await readSecretBlob();
    if (existing) {
      secretMemo = existing;
      return existing;
    }
    const created = randomBytes(32).toString("hex");
    try {
      await writeSecretBlob(created, false);
      secretMemo = created;
      return created;
    } catch {
      const again = await readSecretBlob();
      if (!again) throw new Error("Chiave di sessione non disponibile.");
      secretMemo = again;
      return again;
    }
  }
  ensureDataDir();
  if (!fs.existsSync(secretFile)) {
    fs.writeFileSync(secretFile, randomBytes(32).toString("hex"), { mode: 0o600 });
  }
  secretMemo = fs.readFileSync(secretFile, "utf8").trim();
  return secretMemo;
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [kind, salt, hex] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hex) return false;
  const hash = (await scrypt(password, salt, 64)) as Buffer;
  const expected = Buffer.from(hex, "hex");
  if (hash.length !== expected.length) return false;
  return timingSafeEqual(hash, expected);
}

async function readAdmin(): Promise<AdminAccount | null> {
  if (blobEnabled()) return readJsonBlob<AdminAccount>(adminPath);
  if (!fs.existsSync(adminFile)) return null;
  return JSON.parse(fs.readFileSync(adminFile, "utf8")) as AdminAccount;
}

export async function writeAdmin(account: AdminAccount) {
  if (blobEnabled()) {
    await writeJsonBlob(adminPath, account);
    return;
  }
  ensureDataDir();
  const tmp = `${adminFile}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(account, null, 2));
  fs.renameSync(tmp, adminFile);
}

export async function ensureAdmin() {
  const existing = await readAdmin();
  if (existing) return existing;
  const password = randomBytes(9).toString("base64url");
  const account: AdminAccount = {
    username: "admin",
    passwordHash: await hashPassword(password),
  };
  await writeAdmin(account);
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, "password-iniziale.txt"), `utente: admin\npassword: ${password}\n`, { mode: 0o600 });
  return account;
}

function b64url(input: Buffer | string) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  return buf.toString("base64url");
}

async function hmac(value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    Buffer.from(await getSecret(), "utf8"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, Buffer.from(value));
  return b64url(Buffer.from(sig));
}

export async function createSessionToken(username: string) {
  const payload = b64url(JSON.stringify({ u: username, exp: Date.now() + SESSION_MS }));
  return `${payload}.${await hmac(payload)}`;
}

export async function readSessionToken(token: string | undefined) {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = await hmac(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      u: string;
      exp: number;
    };
    if (!data.u || !data.exp || data.exp < Date.now()) return null;
    const admin = await ensureAdmin();
    if (data.u !== admin.username) return null;
    return data;
  } catch {
    return null;
  }
}

export async function getSession() {
  const jar = await cookies();
  return readSessionToken(jar.get(COOKIE)?.value);
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

export function sessionCookie(token: string) {
  return {
    name: COOKIE,
    value: token,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MS / 1000,
    },
  };
}

export function clearSessionCookie() {
  return {
    name: COOKIE,
    value: "",
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    },
  };
}

export function loginAllowed(ip: string) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt < now) return true;
  return entry.count < 8;
}

export function recordLoginFailure(ip: string) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt < now) {
    attempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return;
  }
  entry.count += 1;
}

export function clearLoginFailures(ip: string) {
  attempts.delete(ip);
}

export function passwordIsStrong(password: string) {
  return password.length >= 10 && /[A-Za-zÀ-ÿ]/.test(password) && /\d/.test(password);
}
