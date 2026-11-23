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

function explain(error: unknown, setup: boolean) {
  const text = error instanceof Error ? error.message : "";
  if (/535|auth|invalid login|credentials/i.test(text)) {
    return setup
      ? "Questa password non è stata accettata. Incollate quella appena creata al passo 2, tutta intera."
      : "La mail di prova non è partita. Rifate i tre passi e incollate una password nuova.";
  }
  if (/timeout|ECONN|ENOTFOUND|ETIMEDOUT|ESOCKET/i.test(text)) {
    return "Microsoft non risponde. Attendete un minuto e riprovate.";
  }
  return setup
    ? "Copiate di nuovo la password del passo 2, dall’inizio alla fine, e riprovate."
    : "La mail di prova non è partita. Riprovate tra un minuto.";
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
    return { ok: false as const, error: explain(error, true) };
  }
}

export async function sendProbe(mailbox: string, password?: string) {
  const to = mailbox.trim();
  const smtp = await settings(to, password);
  if (!smtp || !isEmail(to)) {
    return { ok: false as const, error: "Attivate prima la posta con i tre passi." };
  }
  try {
    await transport(smtp).sendMail({
      from: smtp.from,
      to,
      subject: "Prova del sito COAC",
      text: [
        "Questa è una mail di prova del sito del consorzio.",
        "",
        "Se state leggendo questo messaggio, l’invio funziona.",
        "I moduli Contatti e Donazioni arrivano allo stesso modo.",
        "",
        "Potete cancellare questa mail.",
      ].join("\n"),
    });
    return { ok: true as const, error: "" };
  } catch (error) {
    console.error("Mail di prova non inviata.", error instanceof Error ? error.message : error);
    return { ok: false as const, error: explain(error, false) };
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
