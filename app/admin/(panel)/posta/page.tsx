import Link from "next/link";
import { isEmail } from "@/lib/format";
import { mailIsActive } from "@/lib/mailbox";
import { readContent } from "@/lib/store";
import { saveMailPassword } from "../../actions";

export const dynamic = "force-dynamic";

export default async function AdminPosta({
  searchParams,
}: {
  searchParams: Promise<{ salvato?: string; tolto?: string; errore?: string }>;
}) {
  const query = await searchParams;
  const content = await readContent();
  const email = content.contacts.email.trim();
  const ready = isEmail(email);
  const active = ready && (await mailIsActive());
  return (
    <>
      <h1>Posta</h1>
      <p className="intro">
        Chi compila un modulo sul sito non apre un programma di posta. Il messaggio arriva da solo nella casella del
        consorzio
        {ready ? (
          <>
            {" "}
            <a href={`mailto:${email}`}>{email}</a>
          </>
        ) : null}
        . Una copia resta anche in Messaggi.
      </p>
      {active ? (
        <p className="banner" role="status">
          L’invio è attivo. I moduli Contatti e Donazioni spediscono da soli.
        </p>
      ) : (
        <p className="panel" role="status">
          Per attivare l’invio, seguite i passi e incollate la password per le app.
        </p>
      )}
      {query.salvato === "1" ? (
        <p className="banner" role="status">
          Password salvata. I prossimi moduli arrivano nella casella.
        </p>
      ) : null}
      {query.tolto === "1" ? (
        <p className="banner" role="status">
          Invio disattivato. I moduli restano solo in Messaggi.
        </p>
      ) : null}
      {query.errore ? (
        <p className="banner bad" role="alert">
          {query.errore}
        </p>
      ) : null}
      {!ready ? (
        <p>
          Prima scrivete l’email del consorzio nella pagina <Link href="/admin/testi">Testi</Link>.
        </p>
      ) : (
        <>
          <h2>Come ottenere la password</h2>
          <ol className="steps">
            <li>
              Aprite{" "}
              <a href="https://account.microsoft.com/security" target="_blank" rel="noreferrer">
                la pagina di sicurezza Microsoft
              </a>{" "}
              ed entrate con {email}.
            </li>
            <li>Attivate la verifica in due passaggi, se non è già attiva. Senza quella, Microsoft non crea la password del sito.</li>
            <li>Aprite «Opzioni di sicurezza avanzate».</li>
            <li>Nella sezione «Password per le app» scegliete «Crea una nuova password per l’app».</li>
            <li>Come nome scrivete Sito COAC.</li>
            <li>Microsoft mostra una password a gruppi di lettere. Copiatela tutta.</li>
            <li>Incollatela nel campo qui sotto e premete Salva e attiva.</li>
          </ol>
          <p>
            Il sito prova subito la password con Microsoft. Se è quella giusta, da questo momento ogni modulo parte da solo.
            Rispondendo alla mail si scrive direttamente a chi ha compilato il modulo. La password della casella, quella con
            cui si apre la posta, qui non funziona.
          </p>
          <form action={saveMailPassword} className="admin-card">
            <div className="field">
              <label htmlFor="password">Password per le app</label>
              <input id="password" name="password" type="password" autoComplete="off" required maxLength={80} />
            </div>
            <button className="button dark" type="submit">
              Salva e attiva
            </button>
          </form>
          {active ? (
            <form action={saveMailPassword} style={{ marginTop: "0.8rem" }}>
              <input type="hidden" name="rimuovi" value="1" />
              <button className="button-quiet" type="submit">
                Disattiva l’invio
              </button>
            </form>
          ) : null}
        </>
      )}
    </>
  );
}
