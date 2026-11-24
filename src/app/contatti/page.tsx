import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { readContent } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contatti" };

export default async function ContattiPage({
  searchParams,
}: {
  searchParams: Promise<{ inviato?: string; errore?: string }>;
}) {
  const query = await searchParams;
  const content = await readContent();
  const { address, email, phone, hours } = content.contacts;
  return (
    <>
      <SiteHeader />
      <main className="wrap page-title">
        <p className="kicker">Dove siamo</p>
        <h1>Contatti</h1>
        <div className="panel" style={{ padding: "1.2rem 1.25rem", marginBottom: "1.4rem" }}>
          <p>{address}</p>
          {email ? (
            <p>
              <a href={`mailto:${email}`}>{email}</a>
            </p>
          ) : null}
          {phone ? <p>Telefono: {phone}</p> : null}
          {hours ? <p>{hours}</p> : null}
        </div>
        <h2>Scrivi al consorzio</h2>
        {query.inviato ? (
          <p className="banner" role="status">
            Messaggio inviato. Grazie.
          </p>
        ) : null}
        {query.errore ? (
          <p className="banner bad" role="alert">
            Controllate nome, email e messaggio, poi riprovate.
          </p>
        ) : null}
        <form action="/api/contatti" method="post">
          <div className="field">
            <label htmlFor="nome">Nome e cognome (obbligatorio)</label>
            <input id="nome" name="nome" autoComplete="name" required maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="email">Email (obbligatoria)</label>
            <input id="email" name="email" type="email" autoComplete="email" required maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="telefono">Telefono, se volete</label>
            <input id="telefono" name="telefono" type="tel" autoComplete="tel" maxLength={40} />
          </div>
          <div className="field">
            <label htmlFor="messaggio">Messaggio (obbligatorio)</label>
            <textarea id="messaggio" name="messaggio" required maxLength={4000} />
          </div>
          <div className="trap" aria-hidden="true">
            <label htmlFor="sito">Sito</label>
            <input id="sito" name="sito" tabIndex={-1} autoComplete="off" />
          </div>
          <button className="button dark" type="submit">
            Invia il messaggio
          </button>
        </form>
      </main>
      <SiteFooter />
    </>
  );
}
