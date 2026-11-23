import nodemailer from "nodemailer";
import { isEmail } from "@/lib/format";
import type { MessageKind } from "@/lib/types";

type Outgoing = {
  to: string;
  kind: MessageKind;
  name: string;
  email: string;
  phone: string;
  amount: string;
  body: string;
};

function settings() {
  const user = process.env.SMTP_USER?.trim() ?? "";
  const pass = process.env.SMTP_PASS?.trim() ?? "";
  if (!user || !pass) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  return {
    host: process.env.SMTP_HOST?.trim() || "smtp-mail.outlook.com",
    port,
    secure: port === 465,
    auth: { user, pass },
    from: process.env.SMTP_FROM?.trim() || user,
  };
}

export async function sendToConsortium(message: Outgoing) {
  const smtp = settings();
  const to = message.to.trim();
  if (!smtp || !isEmail(to)) {
    console.error("Email non inviata: mancano SMTP_USER e SMTP_PASS.");
    return false;
  }
  const lines = [
    "È arrivato un messaggio dal sito del consorzio.",
    "",
    `Nome: ${message.name}`,
    `Email: ${message.email}`,
  ];
  if (message.phone) lines.push(`Telefono: ${message.phone}`);
  if (message.kind === "donazione" && message.amount) lines.push(`Importo indicato: ${message.amount}`);
  lines.push(
    "",
    "Messaggio:",
    message.body,
    "",
    "Rispondete a questa mail per scrivere direttamente a chi ha compilato il modulo.",
  );
  const title = message.kind === "donazione" ? "Richiesta di donazione" : "Messaggio dal sito";
  const subjectName = message.name.replace(/[\r\n]/g, " ").slice(0, 80);
  try {
    const transport = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: smtp.auth,
    });
    await transport.sendMail({
      from: smtp.from,
      to,
      replyTo: message.email,
      subject: `${title} — ${subjectName}`,
      text: lines.join("\n"),
    });
    return true;
  } catch (error) {
    console.error("Invio email non riuscito.", error instanceof Error ? error.message : error);
    return false;
  }
}
