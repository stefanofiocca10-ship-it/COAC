import Link from "next/link";
import { Saved } from "@/components/Blocks";
import { formatWhen, isEmail } from "@/lib/format";
import { mailIsActive } from "@/lib/mailbox";
import { readContent } from "@/lib/store";
import { deleteMessage, markMessage } from "../../actions";

export const dynamic = "force-dynamic";

export default async function AdminMessaggi({
  searchParams,
}: {
  searchParams: Promise<{ salvato?: string; errore?: string }>;
}) {
  const query = await searchParams;
  const content = await readContent();
  const mail = isEmail(content.contacts.email) && (await mailIsActive());
  return (
    <>
      <h1>Messaggi</h1>
      <p className="intro">
        Qui arrivano i messaggi dei contatti e le richieste di donazione.
        {mail ? (
          ` Una copia arriva anche a ${content.contacts.email}.`
        ) : (
          <>
            {" "}
            Per riceverli anche per mail, aprite <Link href="/admin/posta">Posta</Link> e seguite i tre passi.
          </>
        )}
      </p>
      <Saved on={query.salvato === "1"} />
      {query.errore ? <p className="banner bad">{query.errore}</p> : null}
      {content.messages.length === 0 ? <p>Non è ancora arrivato nessun messaggio.</p> : null}
      <div className="admin-list">
        {content.messages.map((message) => (
          <article className="message" key={message.id}>
            <p className="kicker">{message.kind === "donazione" ? "Donazione" : "Contatto"}</p>
            <h2>{message.name}</h2>
            <p className="muted">{formatWhen(message.createdAt)}</p>
            <p>
              <a href={`mailto:${message.email}`}>{message.email}</a>
              {message.phone ? ` · ${message.phone}` : ""}
            </p>
            {message.amount ? <p>Importo indicato: {message.amount}</p> : null}
            <p style={{ whiteSpace: "pre-wrap" }}>{message.body}</p>
            {!message.read ? (
              <form action={markMessage}>
                <input type="hidden" name="id" value={message.id} />
                <button className="button dark" type="submit">
                  Segna come letto
                </button>
              </form>
            ) : (
              <p className="muted">Letto</p>
            )}
            <form action={deleteMessage}>
              <input type="hidden" name="id" value={message.id} />
              <label className="check">
                <input type="checkbox" name="confirm" />
                Confermo di voler eliminare
              </label>
              <button className="button danger" type="submit">
                Elimina
              </button>
            </form>
          </article>
        ))}
      </div>
    </>
  );
}
