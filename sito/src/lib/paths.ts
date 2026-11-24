import path from "path";

export const dataDir = path.join(process.cwd(), "..", "contenuti");
export const uploadDir = path.join(dataDir, "uploads");
export const contentFile = path.join(dataDir, "content.json");
export const adminFile = path.join(dataDir, "admin.json");
export const secretFile = path.join(dataDir, "secret.key");
export const mailFile = path.join(dataDir, "mail.json");

export function safeBaseName(name: string) {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "");
  if (!base || base === "." || base === ".." || base.includes("..")) {
    throw new Error("Nome file non valido");
  }
  return base;
}
