import Link from "next/link";
import { isEmail } from "@/lib/format";
import { mailIsActive } from "@/lib/mailbox";
import { readContent } from "@/lib/store";
import { publishedNotices } from "@/lib/view";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const content = await readContent();
  const visible = publishedNotices(content).length;
  const unread = content.messages.filter((message) => !message.read).length;
  const mail = isEmail(content.contacts.email) && (await mailIsActive());
  return (
    <>
      <h1>Riepilogo</h1>
      <p className="intro">
        Da qui si modifica tutto il sito: testi, avvisi, regolamento, documenti, foto e video. Le modifiche si vedono subito.
      </p>
      <div className="tiles">
        <Link className="tile" href="/admin/avvisi">
          <strong>Avvisi</strong>
          {visible === 0 ? "Nessuna comunicazione visibile." : `${visible} comunicazioni visibili sul sito.`}
        </Link>
        <Link className="tile" href="/admin/documenti">
          <strong>Documenti</strong>
          {content.documents.length === 0
            ? "Statuto e moduli non sono ancora caricati."
            : `${content.documents.length} file da scaricare.`}
        </Link>
        <Link className="tile" href="/admin/messaggi">
          <strong>Messaggi</strong>
          {unread === 0 ? "Nessun messaggio nuovo." : `${unread} da leggere.`}
        </Link>
        <Link className="tile" href="/admin/posta">
          <strong>Posta</strong>
          {mail
            ? "I moduli arrivano anche nella casella del consorzio."
            : "Incollate la password per attivare l’invio delle mail."}
        </Link>
      </div>
    </>
  );
}
