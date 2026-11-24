import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { fileReady, mediaUrl } from "@/lib/files";
import { presentContent, readContent } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Documenti" };

export default async function DocumentiPage() {
  const content = await presentContent(await readContent());
  const ready = content.documents.filter((doc) => fileReady(doc));
  const statuto = ready.filter((doc) => doc.category === "statuto");
  const regolamento = ready.filter((doc) => doc.category === "regolamento");
  const moduli = ready.filter((doc) => doc.category === "modulo");
  return (
    <>
      <SiteHeader />
      <main className="wrap page-title">
        <p className="kicker">Download</p>
        <h1>Documenti</h1>
        <p className="intro">{content.documentsIntro}</p>
        <h2>Regolamento</h2>
        {regolamento.length === 0 ? (
          <p>Il PDF del regolamento non è ancora stato caricato.</p>
        ) : (
          <div className="docs">
            {regolamento.map((doc) => (
              <article className="doc" key={doc.id}>
                <h3>{doc.title}</h3>
                {doc.description ? <p>{doc.description}</p> : null}
                <a className="button dark" href={mediaUrl(doc)} download>
                  Scarica il PDF
                </a>
              </article>
            ))}
          </div>
        )}
        <h2>Statuto</h2>
        {statuto.length === 0 ? (
          <p>Lo statuto non è ancora stato caricato. Si potrà scaricare da questa pagina.</p>
        ) : (
          <div className="docs">
            {statuto.map((doc) => (
              <article className="doc" key={doc.id}>
                <h3>{doc.title}</h3>
                {doc.description ? <p>{doc.description}</p> : null}
                <a className="button dark" href={mediaUrl(doc)} download>
                  Scarica il PDF
                </a>
              </article>
            ))}
          </div>
        )}
        <h2>Moduli</h2>
        {moduli.length === 0 ? (
          <p>I moduli saranno pubblicati qui e si potranno scaricare liberamente.</p>
        ) : (
          <div className="docs">
            {moduli.map((doc) => (
              <article className="doc" key={doc.id}>
                <h3>{doc.title}</h3>
                {doc.description ? <p>{doc.description}</p> : null}
                <a className="button dark" href={mediaUrl(doc)} download>
                  Scarica il PDF
                </a>
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
