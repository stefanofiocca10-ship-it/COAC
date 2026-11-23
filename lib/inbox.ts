import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { isEmail, clean } from "@/lib/format";
import { sendToConsortium } from "@/lib/mail";
import { readContent, updateContent } from "@/lib/store";
import type { MessageKind } from "@/lib/types";

const hits = new Map<string, { count: number; resetAt: number }>();

function allowed(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= 8;
}

export async function receive(request: Request, kind: MessageKind) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const form = await request.formData();
  const back = kind === "donazione" ? "/donazioni" : "/contatti";
  if (clean(form.get("sito"), 80)) {
    return NextResponse.redirect(new URL(`${back}?inviato=1`, request.url), 303);
  }
  if (!allowed(ip)) {
    return NextResponse.redirect(new URL(`${back}?errore=1`, request.url), 303);
  }
  const name = clean(form.get("nome"), 120);
  const email = clean(form.get("email"), 120);
  const phone = clean(form.get("telefono"), 40);
  const amount = clean(form.get("importo"), 40);
  const body = clean(form.get("messaggio"), 4000);
  if (name.length < 2 || !isEmail(email) || body.length < 3) {
    return NextResponse.redirect(new URL(`${back}?errore=1`, request.url), 303);
  }
  await updateContent((content) => {
    content.messages.unshift({
      id: randomUUID(),
      kind,
      name,
      email,
      phone,
      amount,
      body,
      createdAt: new Date().toISOString(),
      read: false,
    });
  });
  try {
    const content = await readContent();
    await sendToConsortium({
      to: content.contacts.email,
      kind,
      name,
      email,
      phone,
      amount,
      body,
    });
  } catch (error) {
    console.error("Invio email non riuscito.", error instanceof Error ? error.message : error);
  }
  return NextResponse.redirect(new URL(`${back}?inviato=1`, request.url), 303);
}
