import { NextResponse } from "next/server";
import {
  clearLoginFailures,
  createSessionToken,
  ensureAdmin,
  loginAllowed,
  recordLoginFailure,
  sessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { clean } from "@/lib/format";

export async function POST(request: Request) {
  const form = await request.formData();
  const username = clean(form.get("username"), 40);
  const password = String(form.get("password") ?? "");
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const fail = (code: string) => NextResponse.redirect(new URL(`/admin/login?errore=${code}`, request.url), 303);
  if (!loginAllowed(ip)) return fail("limite");
  const admin = await ensureAdmin();
  const ok = username === admin.username && (await verifyPassword(password, admin.passwordHash));
  if (!ok) {
    recordLoginFailure(ip);
    return fail("1");
  }
  clearLoginFailures(ip);
  const token = await createSessionToken(admin.username);
  const cookie = sessionCookie(token);
  const response = NextResponse.redirect(new URL("/admin", request.url), 303);
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
