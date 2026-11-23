import nodemailer from "nodemailer";
import { isEmail } from "@/lib/format";
import { readMailPassword } from "@/lib/mailbox";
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

type Smtp = {
  host: string;
  port: number;
  secure: boolean;
  auth: { user: string; pass: string };
  from: string;
};

function explain(error: unknown) {
  const text = error instanceof Error ? error.message : "";
  if (/535|auth|invalid login|credentials/i.test(text)) {
    return "Microsoft non ha accettato la password. Incollate la password per le app, non quella con cui aprite la posta.";
  }
  if (/timeout|ECONN|ENOTFOUND|ETIMEDOUT|ESOCKET/i.test(text)) {
    return "Il server di posta non risponde. Riprovate tra qualche minuto.";
  }
  return "La password non ha attivato l'invio. Controllate di aver copiato tutta la password per le app.";
}

async function settings(mailbox: string, passOverride?: string): Promise<Smtp | null> {
  const stored = (passOverride ?? (await readMailPassword())).replace(/\s+/g, "");
  const pass = stored || (process.env.SMTP_PASS ?? "").replace(/\s+/g, "");
  const user = (stored ? mailbox : process.env.SMTP_USER || mailbox).trim();
  if (!pass || !isEmail(user)) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  return {
    host: process.env.SMTP_HOST?.trim() || "smtp-mail.outlook.com",
    port,
    secure: port === 465,
    auth: { user, pass },
    from: user,
  };
}

function transport(smtp: Smtp) {
  return nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: smtp.auth,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });
}

export async function testMailbox(mailbox: string, password: string) {
  const smtp = await settings(mailbox, password);
  if (!smtp) return { ok: false as const, error: "Prima indicate l'email del consorzio nella pagina Testi." };
  try {
    await transport(smtp).verify();
    return { ok: true as const, error: "" };
  } catch (error) {
    console.error("Controllo posta non riuscito.", error instanceof Error ? error.message : error);
    return { ok: false as const, error: explain(error) };
  }
}

export async function sendToConsortium(message: Outgoing) {
  const to = message.to.trim();
  const smtp = await settings(to);
  if (!smtp || !isEmail(to)) {
    console.error("Email non inviata: la posta del sito non è attiva.");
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
    await transport(smtp).sendMail({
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
