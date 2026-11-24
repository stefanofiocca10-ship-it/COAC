import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { paragraphs } from "@/lib/format";
import { readContent } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Donazioni" };

export default async function DonazioniPage({
  searchParams,
}: {
  searchParams: Promise<{ inviato?: string; errore?: string }>;
}) {
  const query = await searchParams;
  const content = await readContent();
  return (
    <>
      <SiteHeader />
      <main className="wrap page-title">
        <p className="kicker">Sostieni il consorzio</p>
        <h1>{content.donationTitle}</h1>
        {paragraphs(content.donationText).map((part) => (
          <p key={part}>{part}</p>
        ))}
        {query.inviato ? (
          <p className="banner" role="status">
            Messaggio ricevuto. Il consorzio vi ricontatterà.
          </p>
        ) : null}
        {query.errore ? (
          <p className="banner bad" role="alert">
            Controllate nome, email e messaggio, poi riprovate.
          </p>
        ) : null}
        <form action="/api/donazioni" method="post">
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
            <label htmlFor="importo">Importo che vorreste donare, se già lo sapete</label>
            <input id="importo" name="importo" maxLength={40} placeholder="Per esempio 50 euro" />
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
            Invia
          </button>
        </form>
      </main>
      <SiteFooter />
    </>
  );
}
