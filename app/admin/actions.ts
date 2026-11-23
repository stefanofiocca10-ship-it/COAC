"use server";

import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  clearSessionCookie,
  ensureAdmin,
  hashPassword,
  passwordIsStrong,
  requireAdmin,
  verifyPassword,
  writeAdmin,
} from "@/lib/auth";
import { checked, clean, isEmail } from "@/lib/format";
import { removeStored, saveUpload } from "@/lib/files";
import { sendProbe, testMailbox } from "@/lib/mail";
import { mailIsActive, markProbe, probeTooSoon, writeMailPassword } from "@/lib/mailbox";
import { readContent, updateContent } from "@/lib/store";
import type { DocCategory, MediaItem } from "@/lib/types";

function dateOf(value: FormDataEntryValue | null) {
  const date = clean(value, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : new Date().toISOString().slice(0, 10);
}

function categoryOf(value: FormDataEntryValue | null): DocCategory {
  const raw = clean(value, 20);
  if (raw === "statuto" || raw === "regolamento") return raw;
  return "modulo";
}

function go(path: string, error?: string): never {
  redirect(error ? `${path}?errore=${encodeURIComponent(error)}` : `${path}?salvato=1`);
}

export async function logout() {
  const jar = await cookies();
  const cookie = clearSessionCookie();
  jar.set(cookie.name, cookie.value, cookie.options);
  redirect("/admin/login");
}

export async function saveTexts(formData: FormData) {
  await requireAdmin();
  await updateContent((content) => {
    content.siteName = clean(formData.get("siteName"), 40) || content.siteName;
    content.siteFullName = clean(formData.get("siteFullName"), 140) || content.siteFullName;
    content.tagline = clean(formData.get("tagline"), 280);
    content.aboutTitle = clean(formData.get("aboutTitle"), 80) || "Il consorzio";
    content.about = clean(formData.get("about"), 8000);
    content.noticesIntro = clean(formData.get("noticesIntro"), 600);
    content.documentsIntro = clean(formData.get("documentsIntro"), 600);
    content.contacts.address = clean(formData.get("address"), 240);
    content.contacts.email = clean(formData.get("email"), 120);
    content.contacts.phone = clean(formData.get("phone"), 40);
    content.contacts.hours = clean(formData.get("hours"), 240);
    content.donationTitle = clean(formData.get("donationTitle"), 80) || "Donazioni";
    content.donationText = clean(formData.get("donationText"), 4000);
  });
  go("/admin/testi");
}

export async function createNotice(formData: FormData) {
  await requireAdmin();
  const title = clean(formData.get("title"), 160);
  const body = clean(formData.get("body"), 8000);
  if (title.length < 3 || body.length < 3) go("/admin/avvisi", "Scrivete un titolo e un testo.");
  await updateContent((content) => {
    content.notices.unshift({
      id: randomUUID(),
      title,
      body,
      date: dateOf(formData.get("date")),
      important: checked(formData.get("important")),
      visible: checked(formData.get("visible")),
    });
  });
  go("/admin/avvisi");
}

export async function updateNotice(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"), 80);
  const title = clean(formData.get("title"), 160);
  const body = clean(formData.get("body"), 8000);
  if (title.length < 3 || body.length < 3) go("/admin/avvisi", "Scrivete un titolo e un testo.");
  await updateContent((content) => {
    const notice = content.notices.find((item) => item.id === id);
    if (!notice) return;
    notice.title = title;
    notice.body = body;
    notice.date = dateOf(formData.get("date"));
    notice.important = checked(formData.get("important"));
    notice.visible = checked(formData.get("visible"));
  });
  go("/admin/avvisi");
}

export async function deleteNotice(formData: FormData) {
  await requireAdmin();
  if (!checked(formData.get("confirm"))) go("/admin/avvisi", "Per eliminare, spuntate la conferma.");
  const id = clean(formData.get("id"), 80);
  await updateContent((content) => {
    content.notices = content.notices.filter((item) => item.id !== id);
  });
  go("/admin/avvisi");
}

export async function saveRulesIntro(formData: FormData) {
  await requireAdmin();
  await updateContent((content) => {
    content.rulesIntro = clean(formData.get("rulesIntro"), 2000);
  });
  go("/admin/regolamento");
}

export async function saveRule(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"), 80);
  const title = clean(formData.get("title"), 140);
  const body = clean(formData.get("body"), 4000);
  if (title.length < 3 || body.length < 3) go("/admin/regolamento", "Ogni regola ha bisogno di titolo e testo.");
  await updateContent((content) => {
    if (!id) {
      content.rules.push({ id: randomUUID(), title, body });
      return;
    }
    const rule = content.rules.find((item) => item.id === id);
    if (!rule) return;
    rule.title = title;
    rule.body = body;
  });
  go("/admin/regolamento");
}

export async function deleteRule(formData: FormData) {
  await requireAdmin();
  if (!checked(formData.get("confirm"))) go("/admin/regolamento", "Per eliminare, spuntate la conferma.");
  const id = clean(formData.get("id"), 80);
  await updateContent((content) => {
    content.rules = content.rules.filter((item) => item.id !== id);
  });
  go("/admin/regolamento");
}

export async function moveRule(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"), 80);
  const direction = clean(formData.get("direction"), 8) === "up" ? -1 : 1;
  await updateContent((content) => {
    const index = content.rules.findIndex((item) => item.id === id);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= content.rules.length) return;
    const [item] = content.rules.splice(index, 1);
    content.rules.splice(next, 0, item);
  });
  go("/admin/regolamento");
}

export async function addDocument(formData: FormData) {
  await requireAdmin();
  const title = clean(formData.get("title"), 160);
  const description = clean(formData.get("description"), 800);
  const category = categoryOf(formData.get("category"));
  const file = formData.get("file");
  if (title.length < 3 || !(file instanceof File) || file.size === 0) {
    go("/admin/documenti", "Servono un titolo e un file PDF.");
  }
  try {
    const saved = await saveUpload(file, "pdf");
    await updateContent((content) => {
      content.documents.unshift({
        id: randomUUID(),
        title,
        description,
        category,
        file: saved.name,
        originalName: saved.originalName,
        uploadedAt: new Date().toISOString(),
      });
    });
  } catch (error) {
    go("/admin/documenti", error instanceof Error ? error.message : "Caricamento non riuscito.");
  }
  go("/admin/documenti");
}

export async function deleteDocument(formData: FormData) {
  await requireAdmin();
  if (!checked(formData.get("confirm"))) go("/admin/documenti", "Per eliminare, spuntate la conferma.");
  const id = clean(formData.get("id"), 80);
  let file = "";
  let remotePath = "";
  await updateContent((content) => {
    const doc = content.documents.find((item) => item.id === id);
    file = doc?.file ?? "";
    remotePath = doc?.remotePath ?? "";
    content.documents = content.documents.filter((item) => item.id !== id);
  });
  await removeStored(file, remotePath);
  go("/admin/documenti");
}

export async function registerDocument(formData: FormData) {
  await requireAdmin();
  const title = clean(formData.get("title"), 160);
  const description = clean(formData.get("description"), 800);
  const category = categoryOf(formData.get("category"));
  const pathname = clean(formData.get("pathname"), 400);
  const remoteUrl = clean(formData.get("url"), 900);
  const originalName = clean(formData.get("original"), 180);
  if (title.length < 3 || !pathname.startsWith("coac/docs/") || pathname.includes("..")) {
    go("/admin/documenti", "Servono un titolo e un file PDF.");
  }
  await updateContent((content) => {
    content.documents.unshift({
      id: randomUUID(),
      title,
      description,
      category,
      file: pathname.split("/").pop() || "documento.pdf",
      originalName: originalName || "documento.pdf",
      uploadedAt: new Date().toISOString(),
      remotePath: pathname,
      remoteUrl,
    });
  });
  go("/admin/documenti");
}

export async function addMedia(formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  const alt = clean(formData.get("alt"), 240);
  const caption = clean(formData.get("caption"), 180);
  if (!(file instanceof File) || file.size === 0) go("/admin/media", "Scegliete una foto o un video.");
  const filename = file.name.toLowerCase();
  const kind = filename.endsWith(".mp4") || filename.endsWith(".webm") || file.type.startsWith("video") ? "video" : "image";
  try {
    const saved = await saveUpload(file, kind);
    await updateContent((content) => {
      const item: MediaItem = {
        id: randomUUID(),
        kind,
        file: saved.name,
        alt: alt || (kind === "video" ? "Video del consorzio" : "Fotografia del consorzio"),
        caption,
        onHome: checked(formData.get("onHome")),
        hero: kind === "image" && checked(formData.get("hero")),
      };
      if (item.hero) {
        content.media.forEach((media) => {
          media.hero = false;
        });
        item.onHome = true;
      }
      content.media.push(item);
    });
  } catch (error) {
    go("/admin/media", error instanceof Error ? error.message : "Caricamento non riuscito.");
  }
  go("/admin/media");
}

export async function registerMedia(formData: FormData) {
  await requireAdmin();
  const pathname = clean(formData.get("pathname"), 400);
  const remoteUrl = clean(formData.get("url"), 900);
  const alt = clean(formData.get("alt"), 240);
  const caption = clean(formData.get("caption"), 180);
  if (!pathname.startsWith("coac/media/") || pathname.includes("..")) {
    go("/admin/media", "Caricamento non valido. Riprovate.");
  }
  const lower = pathname.toLowerCase();
  const kind = lower.includes(".mp4") || lower.includes(".webm") ? "video" : "image";
  await updateContent((content) => {
    const item: MediaItem = {
      id: randomUUID(),
      kind,
      file: pathname.split("/").pop() || "file",
      remotePath: pathname,
      remoteUrl,
      alt: alt || (kind === "video" ? "Video del consorzio" : "Fotografia del consorzio"),
      caption,
      onHome: checked(formData.get("onHome")),
      hero: kind === "image" && checked(formData.get("hero")),
    };
    if (item.hero) {
      content.media.forEach((media) => {
        media.hero = false;
      });
      item.onHome = true;
    }
    content.media.push(item);
  });
  go("/admin/media");
}

export async function updateMedia(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"), 80);
  await updateContent((content) => {
    const item = content.media.find((media) => media.id === id);
    if (!item) return;
    item.alt = clean(formData.get("alt"), 240) || item.alt;
    item.caption = clean(formData.get("caption"), 180);
    item.onHome = checked(formData.get("onHome"));
    const hero = item.kind === "image" && checked(formData.get("hero"));
    if (hero) {
      content.media.forEach((media) => {
        media.hero = false;
      });
      item.hero = true;
      item.onHome = true;
    } else {
      item.hero = false;
    }
  });
  go("/admin/media");
}

export async function deleteMedia(formData: FormData) {
  await requireAdmin();
  if (!checked(formData.get("confirm"))) go("/admin/media", "Per eliminare, spuntate la conferma.");
  const id = clean(formData.get("id"), 80);
  let file = "";
  let remotePath = "";
  await updateContent((content) => {
    const item = content.media.find((media) => media.id === id);
    file = item?.file ?? "";
    remotePath = item?.remotePath ?? "";
    content.media = content.media.filter((media) => media.id !== id);
  });
  await removeStored(file, remotePath);
  go("/admin/media");
}

export async function moveMedia(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"), 80);
  const direction = clean(formData.get("direction"), 8) === "up" ? -1 : 1;
  await updateContent((content) => {
    const index = content.media.findIndex((item) => item.id === id);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= content.media.length) return;
    const [item] = content.media.splice(index, 1);
    content.media.splice(next, 0, item);
  });
  go("/admin/media");
}

export async function markMessage(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"), 80);
  await updateContent((content) => {
    const message = content.messages.find((item) => item.id === id);
    if (message) message.read = true;
  });
  go("/admin/messaggi");
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  if (!checked(formData.get("confirm"))) go("/admin/messaggi", "Per eliminare, spuntate la conferma.");
  const id = clean(formData.get("id"), 80);
  await updateContent((content) => {
    content.messages = content.messages.filter((item) => item.id !== id);
  });
  go("/admin/messaggi");
}

export async function saveMailPassword(formData: FormData) {
  await requireAdmin();
  if (formData.get("rimuovi")) {
    await writeMailPassword("");
    redirect("/admin/posta?tolto=1");
  }
  const content = await readContent();
  const email = content.contacts.email.trim();
  if (!isEmail(email)) go("/admin/posta", "Scrivete prima l'email del consorzio nella pagina Testi.");
  const password = String(formData.get("password") ?? "").replace(/\s+/g, "");
  if (password.length < 8) go("/admin/posta", "Il campo è troppo corto. Incollate tutta la password del passo 2.");
  const check = await testMailbox(email, password);
  if (!check.ok) go("/admin/posta", check.error);
  await writeMailPassword(password);
  const probe = await sendProbe(email, password);
  if (!probe.ok) {
    go("/admin/posta", "La password è salvata. La mail di prova non è partita: attendete un minuto e premete «Invia una mail di prova».");
  }
  await markProbe();
  go("/admin/posta");
}

export async function sendMailProbe() {
  await requireAdmin();
  const content = await readContent();
  const email = content.contacts.email.trim();
  if (!isEmail(email) || !(await mailIsActive())) {
    go("/admin/posta", "Attivate prima la posta con i tre passi.");
  }
  if (await probeTooSoon()) {
    go("/admin/posta", "La prova è appena partita. Attendete un momento prima di inviarne un’altra.");
  }
  const probe = await sendProbe(email);
  if (!probe.ok) go("/admin/posta", probe.error);
  await markProbe();
  redirect("/admin/posta?prova=1");
}

export async function changeAccess(formData: FormData) {
  await requireAdmin();
  const admin = await ensureAdmin();
  const current = String(formData.get("current") ?? "");
  const username = clean(formData.get("username"), 40);
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (!(await verifyPassword(current, admin.passwordHash))) {
    go("/admin/accesso", "La password attuale non è corretta.");
  }
  if (!/^[A-Za-z0-9._-]{3,40}$/.test(username)) {
    go("/admin/accesso", "Il nome utente può contenere lettere, numeri, punto, trattino e trattino basso.");
  }
  if (password && !passwordIsStrong(password)) {
    go("/admin/accesso", "La nuova password deve avere almeno 10 caratteri, con lettere e numeri.");
  }
  if (password && password !== confirm) go("/admin/accesso", "Le due password nuove non coincidono.");
  await writeAdmin({
    username,
    passwordHash: password ? await hashPassword(password) : admin.passwordHash,
  });
  const jar = await cookies();
  const tokenCookie = clearSessionCookie();
  jar.set(tokenCookie.name, "", tokenCookie.options);
  redirect("/admin/login?aggiornato=1");
}
