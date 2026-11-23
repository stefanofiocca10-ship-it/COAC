import Link from "next/link";
import { MailPasswordField } from "@/components/MailPasswordField";
import { isEmail } from "@/lib/format";
import { mailIsActive } from "@/lib/mailbox";
import { readContent } from "@/lib/store";
import { saveMailPassword, sendMailProbe } from "../../actions";

export const dynamic = "force-dynamic";

function Guide({ email }: { email: string }) {
  return (
    <div className="mail-guide">
      <p className="mail-once">Si fa una volta sola. Poi i messaggi partono da soli.</p>
      <article className="mail-step">
        <p className="mail-num">1</p>
        <h2>Aprite Microsoft</h2>
        <div className="mail-body">
          <p>Entrate con questa casella:</p>
          <p className="mail-address">{email}</p>
          <a className="button dark" href="https://account.microsoft.com/security" target="_blank" rel="noreferrer">
            Apri la pagina Microsoft
          </a>
        </div>
      </article>
      <article className="mail-step">
        <p className="mail-num">2</p>
        <h2>Create la password del sito</h2>
        <div className="mail-body">
          <ol className="mail-points">
            <li>Se Microsoft chiede una conferma sul telefono, seguitela.</li>
            <li>Aprite «Opzioni di sicurezza avanzate».</li>
            <li>Cercate «Password per le app».</li>
            <li>Premete «Crea una nuova password per l’app».</li>
            <li>Come nome scrivete Sito COAC.</li>
            <li>Copiate tutta la password che compare. Ha l’aspetto di «abcd efgh ijkl mnop».</li>
          </ol>
          <p>Nel campo del passo 3 va questa password nuova.</p>
          <p>Se «Password per le app» non compare, attivate prima «Verifica in due passaggi» e ripetete questo passo.</p>
        </div>
      </article>
      <article className="mail-step">
        <p className="mail-num">3</p>
        <h2>Incollatela e salvate</h2>
        <div className="mail-body">
          <p>Gli spazi si possono lasciare. Il sito li sistema. Appena il salvataggio riesce, nella casella arriva una mail di prova.</p>
          <form action={saveMailPassword}>
            <MailPasswordField />
            <button className="button dark" type="submit">
              Salva e attiva l’invio
            </button>
          </form>
        </div>
      </article>
    </div>
  );
}

export default async function AdminPosta({
  searchParams,
}: {
  searchParams: Promise<{ salvato?: string; tolto?: string; prova?: string; errore?: string }>;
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
        Quando qualcuno scrive dal sito, il messaggio arriva nella casella del consorzio. Chi scrive resta sulla pagina e
        non apre un programma di posta.
      </p>
      {active && !query.errore ? (
        <p className="banner" role="status">
          La posta funziona. I moduli Contatti e Donazioni arrivano a {email}. Per rispondere, usate il tasto rispondi di
          quella mail.
        </p>
      ) : ready ? (
        <p className="panel" role="status">
          La posta è ancora da attivare. Seguite i tre passi qui sotto.
        </p>
      ) : null}
      {query.salvato === "1" ? (
        <p className="banner" role="status">
          Fatto. Nella casella è in arrivo una mail con oggetto «Prova del sito COAC». Se la vedete, anche i messaggi
          scritti sul sito arrivano. Guardate anche nella posta indesiderata.
        </p>
      ) : null}
      {query.prova === "1" ? (
        <p className="banner" role="status">
          Mail di prova inviata a {email}. Controllate la casella, anche la posta indesiderata. L’oggetto è «Prova del
          sito COAC».
        </p>
      ) : null}
      {query.tolto === "1" ? (
        <p className="banner" role="status">
          Invio fermato. I moduli restano in Messaggi. Per riaccenderlo, ripetete i tre passi.
        </p>
      ) : null}
      {query.errore ? (
        <p className="banner bad" role="alert">
          {query.errore}
        </p>
      ) : null}
      {!ready ? (
        <div className="mail-guide">
          <article className="mail-step">
            <p className="mail-num">1</p>
            <h2>Manca l’indirizzo</h2>
            <div className="mail-body">
              <p>Scrivete l’email del consorzio nella pagina Testi, poi tornate qui.</p>
              <Link className="button dark" href="/admin/testi">
                Vai ai Testi
              </Link>
            </div>
          </article>
        </div>
      ) : active ? (
        <>
          <form action={sendMailProbe} className="admin-card mail-probe">
            <h2>Controllare che funzioni</h2>
            <p>
              Il tasto manda subito una mail di prova a {email}. Se arriva, anche le richieste scritte sui moduli del
              sito arrivano.
            </p>
            <button className="button dark" type="submit">
              Invia una mail di prova
            </button>
          </form>
          <details className="mail-again">
          <summary>Cambiare la password o fermare l’invio</summary>
          <Guide email={email} />
          <form action={saveMailPassword}>
            <input type="hidden" name="rimuovi" value="1" />
            <button className="button-quiet" type="submit">
              Ferma l’invio
            </button>
          </form>
        </details>
        </>
      ) : (
        <Guide email={email} />
      )}
    </>
  );
}
